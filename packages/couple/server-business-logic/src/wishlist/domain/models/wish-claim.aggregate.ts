import { AggregateRoot, EntityMetadata } from '@cocooning/shared-kernel/domain';
import { WishClaimCreatedEvent } from '../events/wish-claim-created.event';
import { WishClaimPurchaseMarkedEvent } from '../events/wish-claim-purchase-marked.event';
import { WishClaimWithdrawnEvent } from '../events/wish-claim-withdrawn.event';
import { wishlistEventParamsOf } from '../events/wishlist-event-params';
import { WishAccessValidator } from '../services/wish-access.validator';
import { WishClaimId } from '../value-objects/wish-claim-id.vo';
import type {
    CreateWishClaimInput,
    WishClaimProps,
    WishClaimSnapshot,
} from './wish-claim.aggregate.type';

const INITIAL_VERSION = 1;

// R7, R8: « Je m'en occupe », private to the partner who gives; its author never learns of it.
export class WishClaim extends AggregateRoot {
    private constructor(private readonly props: WishClaimProps) {
        super();
    }

    // R7, R9: never one's own wish, never a wish set aside; one claim per wish is the unique index's.
    static create(
        { ownerId, wish }: CreateWishClaimInput,
        now: Date,
    ): WishClaim {
        const target = wish.toSnapshot();
        WishAccessValidator.ensureClaimable(
            target.ownerId,
            target.status,
            ownerId,
        );
        const claim = new WishClaim({
            id: WishClaimId.generate(),
            coupleId: target.coupleId,
            ownerId,
            wishId: target.id,
            purchased: false,
            version: INITIAL_VERSION,
            metadata: EntityMetadata.create(now),
        });
        const params = wishlistEventParamsOf(claim.props, ownerId, now, {
            wishId: target.id,
        });
        claim.addDomainEvent(new WishClaimCreatedEvent(params));
        return claim;
    }

    static fromSnapshot(snapshot: WishClaimSnapshot): WishClaim {
        return new WishClaim({
            ...snapshot,
            id: WishClaimId.from(snapshot.id),
            metadata: EntityMetadata.fromSnapshot(snapshot.metadata),
        });
    }

    // R8: the « Acheté » box, ticked or cleared; the author never sees it.
    markPurchased(purchased: boolean, now: Date): void {
        this.props.purchased = purchased;
        this.props.metadata = this.props.metadata.recordUpdate(now);
        const params = wishlistEventParamsOf(
            this.props,
            this.props.ownerId,
            now,
            {
                purchased,
            },
        );
        this.addDomainEvent(new WishClaimPurchaseMarkedEvent(params));
    }

    // R7: « Je ne m'en occupe plus », softly.
    withdraw(now: Date): void {
        this.props.metadata = this.props.metadata.recordDeletion(now);
        const params = wishlistEventParamsOf(
            this.props,
            this.props.ownerId,
            now,
            null,
        );
        this.addDomainEvent(new WishClaimWithdrawnEvent(params));
    }

    get wishId(): string {
        return this.props.wishId;
    }

    get purchased(): boolean {
        return this.props.purchased;
    }

    toSnapshot(): WishClaimSnapshot {
        return {
            id: this.props.id.getValue(),
            coupleId: this.props.coupleId,
            ownerId: this.props.ownerId,
            wishId: this.props.wishId,
            purchased: this.props.purchased,
            version: this.props.version,
            metadata: this.props.metadata.toSnapshot(),
        };
    }
}
