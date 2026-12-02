import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type WishlistEventParams,
    toWishlistDomainEventParams,
} from './wishlist-event-params';

export type WishClaimPurchaseMarkedData = {
    readonly purchased: boolean;
};

export class WishClaimPurchaseMarkedEvent extends DomainEventBase<WishClaimPurchaseMarkedData> {
    static readonly EVENT_NAME = 'wishlist.wish-claim.purchase-marked' as const;

    constructor(params: WishlistEventParams<WishClaimPurchaseMarkedData>) {
        super(
            toWishlistDomainEventParams(
                WishClaimPurchaseMarkedEvent.EVENT_NAME,
                params,
            ),
        );
    }
}
