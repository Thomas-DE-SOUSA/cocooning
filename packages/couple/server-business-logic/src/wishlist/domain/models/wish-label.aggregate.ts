import type { LabelColor } from '@cocooning/couple-shared-kernel/enums';
import { AggregateRoot, EntityMetadata } from '@cocooning/shared-kernel/domain';
import { WishLabelCreatedEvent } from '../events/wish-label-created.event';
import { WishLabelDeletedEvent } from '../events/wish-label-deleted.event';
import { WishLabelEditedEvent } from '../events/wish-label-edited.event';
import { wishlistEventParamsOf } from '../events/wishlist-event-params';
import { WishLabelId } from '../value-objects/wish-label-id.vo';
import { WishLabelName } from '../value-objects/wish-label-name.vo';
import type {
    CreateWishLabelInput,
    WishLabelProps,
    WishLabelSnapshot,
} from './wish-label.aggregate.type';

const INITIAL_VERSION = 1;

// R6: the labels belong to the couple; both partners create, edit and delete them.
export class WishLabel extends AggregateRoot {
    private constructor(private readonly props: WishLabelProps) {
        super();
    }

    static create(input: CreateWishLabelInput, now: Date): WishLabel {
        const label = new WishLabel({
            ...input,
            id: WishLabelId.generate(),
            version: INITIAL_VERSION,
            metadata: EntityMetadata.create(now),
        });
        const data = { ownerId: input.ownerId, color: input.color };
        label.addDomainEvent(
            new WishLabelCreatedEvent(
                wishlistEventParamsOf(label.props, input.ownerId, now, data),
            ),
        );
        return label;
    }

    static fromSnapshot(snapshot: WishLabelSnapshot): WishLabel {
        return new WishLabel({
            ...snapshot,
            id: WishLabelId.from(snapshot.id),
            name: WishLabelName.from(snapshot.name),
            metadata: EntityMetadata.fromSnapshot(snapshot.metadata),
        });
    }

    // R6: one edit renames and recolours.
    edit(
        userId: string,
        name: WishLabelName,
        color: LabelColor,
        now: Date,
    ): void {
        this.props.name = name;
        this.props.color = color;
        this.props.metadata = this.props.metadata.recordUpdate(now);
        this.addDomainEvent(
            new WishLabelEditedEvent(
                wishlistEventParamsOf(this.props, userId, now, { color }),
            ),
        );
    }

    // R6: softly; its wishes lose it through the repository, in the same unit of work.
    delete(userId: string, now: Date): void {
        this.props.metadata = this.props.metadata.recordDeletion(now);
        this.addDomainEvent(
            new WishLabelDeletedEvent(
                wishlistEventParamsOf(this.props, userId, now, null),
            ),
        );
    }

    get id(): WishLabelId {
        return this.props.id;
    }

    get coupleId(): string {
        return this.props.coupleId;
    }

    get updatedAt(): Date {
        return this.props.metadata.updatedAt;
    }

    toSnapshot(): WishLabelSnapshot {
        return {
            id: this.props.id.getValue(),
            coupleId: this.props.coupleId,
            ownerId: this.props.ownerId,
            name: this.props.name.value,
            color: this.props.color,
            version: this.props.version,
            metadata: this.props.metadata.toSnapshot(),
        };
    }
}
