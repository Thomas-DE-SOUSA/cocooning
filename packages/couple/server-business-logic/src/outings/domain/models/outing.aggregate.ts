import {
    type InstantPhotoContentType,
    type OutingStatus,
    OutingStatusEnum,
    type OutingVisibility,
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
import { OutingPhotoAddedEvent } from '../events/outing-photo-added.event';
import { OutingRevisitedEvent } from '../events/outing-revisited.event';
import { OutingSharedEvent } from '../events/outing-shared.event';
import {
    type OutingFactData,
    type OutingsEventParams,
    outingsEventParamsOf,
} from '../events/outings-event-params';
import { OutingAccessValidator } from '../services/outing-access.validator';
import { doneOutingVisibility } from '../services/outing-done-visibility';
import { locatedOutingDetails } from '../services/outing-place.resolver';
import type { OutingDetails } from '../value-objects/outing-details';
import { OutingId } from '../value-objects/outing-id.vo';
import {
    type OutingPhoto,
    type OutingPhotoReplacement,
    existingOutingPhoto,
    newOutingPhoto,
    outingPhotoFileKey,
    outingPhotoFileKeys,
    outingPhotoReplacement,
} from '../value-objects/outing-photo';
import type { PlaceLocation } from '../value-objects/place-location';
import {
    findMemory,
    rewriteMemory,
    setMemoryPhoto,
    sortMemories,
} from './outing-memories';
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

type OutingFactClass<TExtra> = new (
    params: OutingsEventParams<OutingFactData & TExtra>,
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
            photo: null,
            status: OutingStatusEnum.PLANNED,
            memories: [],
            version: INITIAL_VERSION,
            metadata: EntityMetadata.create(now),
        });
        const data = { ownerId: input.ownerId };
        outing.record(OutingCreatedEvent, input.ownerId, now, data);
        return outing;
    }

    static fromSnapshot(snapshot: OutingSnapshot): Outing {
        return new Outing(outingPropsFromSnapshot(snapshot));
    }

    // R1: whoever sees the date edits it.
    edit(userId: string, details: OutingDetails, now: Date): void {
        this.props.details = details;
        this.touch(OutingEditedEvent, userId, now, {});
    }

    // R15, decision 0071: the position found for the address; the place search is no partner's act, so no event.
    locate(location: PlaceLocation): void {
        this.props.details = locatedOutingDetails(this.props.details, location);
    }

    // R2: only a private date can be shared, and only its author sees it.
    share(userId: string, now: Date): void {
        this.props.visibility = OutingVisibilityEnum.SHARED;
        this.touch(OutingSharedEvent, userId, now, {});
    }

    // R2: only the author makes a shared date private; R13: a done date stays shared.
    makePrivate(userId: string, now: Date): void {
        OutingAccessValidator.ensureOwner(this.props.ownerId, userId);
        this.ensureStatus(OutingStatusEnum.PLANNED);
        this.props.visibility = OutingVisibilityEnum.PRIVATE;
        this.touch(OutingMadePrivateEvent, userId, now, {});
    }

    // R1: softly, for both partners.
    delete(userId: string, now: Date): void {
        this.props.metadata = this.props.metadata.recordDeletion(now);
        this.record(OutingDeletedEvent, userId, now, {});
    }

    // R12, R13: « On l'a fait » adds a memory, moves the date to « Souvenirs », private or shared as asked.
    markDone(
        userId: string,
        memory: OutingMemoryInput,
        visibility: OutingVisibility,
        now: Date,
    ): void {
        this.ensureStatus(OutingStatusEnum.PLANNED);
        const kept = doneOutingVisibility(this.props.visibility, visibility);
        const added = OutingMemory.record(memory.day, memory.note, now);
        this.props.memories = sortMemories([...this.props.memories, added]);
        this.props.status = OutingStatusEnum.DONE;
        this.props.visibility = kept;
        const outingMemoryId = added.toSnapshot().id;
        this.touch(OutingMarkedDoneEvent, userId, now, { outingMemoryId });
    }

    // R14: « On y retourne », back to the list with its memories.
    revisit(userId: string, now: Date): void {
        this.ensureStatus(OutingStatusEnum.DONE);
        this.props.status = OutingStatusEnum.PLANNED;
        this.touch(OutingRevisitedEvent, userId, now, {});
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

    // Decision 0069: a new photo under a new key, returned so that its file is stored before the date is saved.
    replacePhoto(
        userId: string,
        contentType: InstantPhotoContentType,
        now: Date,
    ): OutingPhotoReplacement {
        const previous = this.props.photo;
        const photo = newOutingPhoto(contentType);
        this.props.photo = photo;
        const added = { outingMemoryId: null };
        this.touch(OutingPhotoAddedEvent, userId, now, added);
        return outingPhotoReplacement(this.props.coupleId, photo, previous);
    }

    // The key returned is the file to delete once the date is saved.
    removePhoto(userId: string, now: Date): string {
        const photo = existingOutingPhoto(this.props.photo);
        this.props.photo = null;
        this.touch(OutingEditedEvent, userId, now, {});
        return this.fileKeyOf(photo);
    }

    // R12, decision 0069: the photo of one memory, as the photo of the date.
    replaceMemoryPhoto(
        userId: string,
        outingMemoryId: string,
        contentType: InstantPhotoContentType,
        now: Date,
    ): OutingPhotoReplacement {
        const previous = this.memoryPhoto(outingMemoryId);
        const photo = newOutingPhoto(contentType);
        this.writeMemoryPhoto(userId, outingMemoryId, photo, now);
        return outingPhotoReplacement(this.props.coupleId, photo, previous);
    }

    removeMemoryPhoto(
        userId: string,
        outingMemoryId: string,
        now: Date,
    ): string {
        const photo = existingOutingPhoto(this.memoryPhoto(outingMemoryId));
        this.writeMemoryPhoto(userId, outingMemoryId, null, now);
        return this.fileKeyOf(photo);
    }

    memoryPhoto(outingMemoryId: string): OutingPhoto | null {
        return findMemory(this.props.memories, outingMemoryId).photo;
    }

    // The files of the date and of its memories, deleted with it.
    get photoFileKeys(): ReadonlyArray<string> {
        const { coupleId, photo, memories } = this.props;
        return outingPhotoFileKeys(coupleId, [
            photo,
            ...memories.map((memory) => memory.photo),
        ]);
    }

    get photo(): OutingPhoto | null {
        return this.props.photo;
    }

    get coupleId(): string {
        return this.props.coupleId;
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

    private writeMemoryPhoto(
        userId: string,
        outingMemoryId: string,
        photo: OutingPhoto | null,
        now: Date,
    ): void {
        this.props.memories = setMemoryPhoto(
            this.props.memories,
            outingMemoryId,
            photo,
        );
        const Event =
            photo === null ? OutingMemoryEditedEvent : OutingPhotoAddedEvent;
        this.touch(Event, userId, now, { outingMemoryId });
    }

    private fileKeyOf(photo: OutingPhoto): string {
        return outingPhotoFileKey(this.props.coupleId, photo);
    }

    private ensureStatus(expected: OutingStatus): void {
        OutingAccessValidator.ensureStatus(this.props.status, expected);
    }

    private touch<TExtra>(
        Event: OutingFactClass<TExtra>,
        userId: string,
        now: Date,
        extra: TExtra,
    ): void {
        this.props.metadata = this.props.metadata.recordUpdate(now);
        this.record(Event, userId, now, extra);
    }

    // Decision 0081: every fact says the name and the visibility after the gesture.
    private record<TExtra>(
        Event: OutingFactClass<TExtra>,
        userId: string,
        now: Date,
        extra: TExtra,
    ): void {
        const { visibility, details } = this.props;
        const data = { visibility, title: details.name.value, ...extra };
        this.addDomainEvent(
            new Event(outingsEventParamsOf(this.props, userId, now, data)),
        );
    }
}
