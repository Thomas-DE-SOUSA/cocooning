import {
    type OutingStatus,
    OutingStatusEnum,
    OutingVisibilityEnum,
} from '@cocooning/couple-shared-kernel/enums';
import {
    AggregateRoot,
    type DomainEvent,
    EntityMetadata,
} from '@cocooning/shared-kernel/domain';
import { OutingCreatedEvent } from '../events/outing-created.event';
import { OutingDeletedEvent } from '../events/outing-deleted.event';
import { OutingEditedEvent } from '../events/outing-edited.event';
import { OutingMadePrivateEvent } from '../events/outing-made-private.event';
import { OutingMarkedDoneEvent } from '../events/outing-marked-done.event';
import { OutingMemoryEditedEvent } from '../events/outing-memory-edited.event';
import { OutingRevisitedEvent } from '../events/outing-revisited.event';
import { OutingSharedEvent } from '../events/outing-shared.event';
import {
    type OutingsEventParams,
    outingsEventParamsOf,
} from '../events/outings-event-params';
import { OutingAccessValidator } from '../services/outing-access.validator';
import type { OutingDetails } from '../value-objects/outing-details';
import { OutingId } from '../value-objects/outing-id.vo';
import { rewriteMemory, sortMemories } from './outing-memories';
import { OutingMemory } from './outing-memory.entity';
import {
    outingPropsFromSnapshot,
    outingSnapshotFromProps,
} from './outing.aggregate.snapshot';
import type {
    CreateOutingInput,
    OutingMemoryInput,
    OutingProps,
    OutingSnapshot,
} from './outing.aggregate.type';

const INITIAL_VERSION = 1;

type OutingFactClass<TData> = new (
    params: OutingsEventParams<TData>,
) => DomainEvent;

// R1: a shared date is both partners'; a private one exists for its author only, the reads filter it out for the other.
export class Outing extends AggregateRoot {
    private constructor(private readonly props: OutingProps) {
        super();
    }

    static create(input: CreateOutingInput, now: Date): Outing {
        const outing = new Outing({
            ...input,
            id: OutingId.generate(),
            status: OutingStatusEnum.PLANNED,
            memories: [],
            version: INITIAL_VERSION,
            metadata: EntityMetadata.create(now),
        });
        const data = { ownerId: input.ownerId, visibility: input.visibility };
        outing.record(OutingCreatedEvent, input.ownerId, now, data);
        return outing;
    }

    static fromSnapshot(snapshot: OutingSnapshot): Outing {
        return new Outing(outingPropsFromSnapshot(snapshot));
    }

    // R1: whoever sees the date edits it.
    edit(userId: string, details: OutingDetails, now: Date): void {
        this.props.details = details;
        this.touch(OutingEditedEvent, userId, now, null);
    }

    // R2: only a private date can be shared, and only its author sees it.
    share(userId: string, now: Date): void {
        this.props.visibility = OutingVisibilityEnum.SHARED;
        this.touch(OutingSharedEvent, userId, now, null);
    }

    // R2: only the author makes a shared date private; R13: a done date stays shared.
    makePrivate(userId: string, now: Date): void {
        OutingAccessValidator.ensureOwner(this.props.ownerId, userId);
        this.ensureStatus(OutingStatusEnum.PLANNED);
        this.props.visibility = OutingVisibilityEnum.PRIVATE;
        this.touch(OutingMadePrivateEvent, userId, now, null);
    }

    // R1: softly, for both partners.
    delete(userId: string, now: Date): void {
        this.props.metadata = this.props.metadata.recordDeletion(now);
        this.record(OutingDeletedEvent, userId, now, null);
    }

    // R12, R13: « On l'a fait » adds a memory, moves the date to « Souvenirs » and shares it.
    markDone(userId: string, memory: OutingMemoryInput, now: Date): void {
        this.ensureStatus(OutingStatusEnum.PLANNED);
        const added = OutingMemory.record(memory.day, memory.note, now);
        this.props.memories = sortMemories([...this.props.memories, added]);
        this.props.status = OutingStatusEnum.DONE;
        this.props.visibility = OutingVisibilityEnum.SHARED;
        const outingMemoryId = added.toSnapshot().id;
        this.touch(OutingMarkedDoneEvent, userId, now, { outingMemoryId });
    }

    // R14: « On y retourne », back to the list with its memories.
    revisit(userId: string, now: Date): void {
        this.ensureStatus(OutingStatusEnum.DONE);
        this.props.status = OutingStatusEnum.PLANNED;
        this.touch(OutingRevisitedEvent, userId, now, null);
    }

    // R12: the day and the word of one memory.
    editMemory(
        userId: string,
        outingMemoryId: string,
        memory: OutingMemoryInput,
        now: Date,
    ): void {
        this.props.memories = rewriteMemory(
            this.props.memories,
            outingMemoryId,
            memory,
        );
        this.touch(OutingMemoryEditedEvent, userId, now, { outingMemoryId });
    }

    get id(): OutingId {
        return this.props.id;
    }

    get updatedAt(): Date {
        return this.props.metadata.updatedAt;
    }

    toSnapshot(): OutingSnapshot {
        return outingSnapshotFromProps(this.props);
    }

    private ensureStatus(expected: OutingStatus): void {
        OutingAccessValidator.ensureStatus(this.props.status, expected);
    }

    private touch<TData>(
        Event: OutingFactClass<TData>,
        userId: string,
        now: Date,
        data: TData,
    ): void {
        this.props.metadata = this.props.metadata.recordUpdate(now);
        this.record(Event, userId, now, data);
    }

    private record<TData>(
        Event: OutingFactClass<TData>,
        userId: string,
        now: Date,
        data: TData,
    ): void {
        this.addDomainEvent(
            new Event(outingsEventParamsOf(this.props, userId, now, data)),
        );
    }
}
