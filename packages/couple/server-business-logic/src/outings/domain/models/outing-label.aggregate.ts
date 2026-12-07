import {
    type LabelColor,
    type OutingLabelKind,
    OutingLabelKindEnum,
} from '@cocooning/couple-shared-kernel/enums';
import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { AggregateRoot, EntityMetadata } from '@cocooning/shared-kernel/domain';
import { OutingLabelCreatedEvent } from '../events/outing-label-created.event';
import { OutingLabelDeletedEvent } from '../events/outing-label-deleted.event';
import { OutingLabelEditedEvent } from '../events/outing-label-edited.event';
import { outingsEventParamsOf } from '../events/outings-event-params';
import { OutingsException } from '../exceptions/outings.exception';
import { OutingLabelId } from '../value-objects/outing-label-id.vo';
import { OutingLabelName } from '../value-objects/outing-label-name.vo';
import type {
    CreateOutingLabelInput,
    OutingLabelProps,
    OutingLabelSnapshot,
} from './outing-label.aggregate.type';
import { STARTER_OUTING_LABELS } from './starter-outing-labels';

const INITIAL_VERSION = 1;

// R7: the labels belong to the couple; both partners create, edit and delete them.
export class OutingLabel extends AggregateRoot {
    private constructor(private readonly props: OutingLabelProps) {
        super();
    }

    // R7: a label a partner adds is the couple's own; only the starter set has the Restaurant.
    static create(input: CreateOutingLabelInput, now: Date): OutingLabel {
        return OutingLabel.open(input, OutingLabelKindEnum.CUSTOM, now);
    }

    // R7, decision 0069: Restaurant, Bar, Expo, Voyage and Balade, in this order.
    static createStarterSet(
        coupleId: string,
        ownerId: string,
        now: Date,
    ): ReadonlyArray<OutingLabel> {
        return STARTER_OUTING_LABELS.map(({ name, color, kind }) =>
            OutingLabel.open(
                { coupleId, ownerId, name: OutingLabelName.from(name), color },
                kind,
                now,
            ),
        );
    }

    static fromSnapshot(snapshot: OutingLabelSnapshot): OutingLabel {
        return new OutingLabel({
            ...snapshot,
            id: OutingLabelId.from(snapshot.id),
            name: OutingLabelName.from(snapshot.name),
            metadata: EntityMetadata.fromSnapshot(snapshot.metadata),
        });
    }

    private static open(
        input: CreateOutingLabelInput,
        kind: OutingLabelKind,
        now: Date,
    ): OutingLabel {
        const label = new OutingLabel({
            ...input,
            id: OutingLabelId.generate(),
            kind,
            version: INITIAL_VERSION,
            metadata: EntityMetadata.create(now),
        });
        const data = { ownerId: input.ownerId, color: input.color, kind };
        label.addDomainEvent(
            new OutingLabelCreatedEvent(
                outingsEventParamsOf(label.props, input.ownerId, now, data),
            ),
        );
        return label;
    }

    // R7: one edit renames and recolours; the Restaurant keeps its kind.
    edit(
        userId: string,
        name: OutingLabelName,
        color: LabelColor,
        now: Date,
    ): void {
        this.props.name = name;
        this.props.color = color;
        this.props.metadata = this.props.metadata.recordUpdate(now);
        this.addDomainEvent(
            new OutingLabelEditedEvent(
                outingsEventParamsOf(this.props, userId, now, { color }),
            ),
        );
    }

    // R8: softly; never the Restaurant, which opens the cuisine (R5).
    delete(userId: string, now: Date): void {
        if (this.props.kind === OutingLabelKindEnum.RESTAURANT) {
            throw new OutingsException({
                code: OutingsExceptionCodeEnum.OUTING_LABEL_UNDELETABLE,
                message: 'The restaurant label is never deleted',
            });
        }
        this.props.metadata = this.props.metadata.recordDeletion(now);
        this.addDomainEvent(
            new OutingLabelDeletedEvent(
                outingsEventParamsOf(this.props, userId, now, null),
            ),
        );
    }

    get id(): OutingLabelId {
        return this.props.id;
    }

    get kind(): OutingLabelKind {
        return this.props.kind;
    }

    get updatedAt(): Date {
        return this.props.metadata.updatedAt;
    }

    toSnapshot(): OutingLabelSnapshot {
        return {
            id: this.props.id.getValue(),
            coupleId: this.props.coupleId,
            ownerId: this.props.ownerId,
            name: this.props.name.value,
            color: this.props.color,
            kind: this.props.kind,
            version: this.props.version,
            metadata: this.props.metadata.toSnapshot(),
        };
    }
}
