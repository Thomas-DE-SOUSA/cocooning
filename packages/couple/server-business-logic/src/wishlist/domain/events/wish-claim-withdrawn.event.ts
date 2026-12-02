import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type WishlistEventParams,
    toWishlistDomainEventParams,
} from './wishlist-event-params';

export class WishClaimWithdrawnEvent extends DomainEventBase<null> {
    static readonly EVENT_NAME = 'wishlist.wish-claim.withdrawn' as const;

    constructor(params: WishlistEventParams<null>) {
        super(
            toWishlistDomainEventParams(
                WishClaimWithdrawnEvent.EVENT_NAME,
                params,
            ),
        );
    }
}
