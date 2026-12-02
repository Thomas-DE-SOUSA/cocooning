import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type WishClaimNoticeData,
    type WishlistEventParams,
    toWishlistDomainEventParams,
} from './wishlist-event-params';

// R12: the author deleted the wish; claimedByPartner only when claimed and not yet purchased.
export class WishWithdrawnEvent extends DomainEventBase<WishClaimNoticeData> {
    static readonly EVENT_NAME = 'wishlist.wish.withdrawn' as const;

    constructor(params: WishlistEventParams<WishClaimNoticeData>) {
        super(
            toWishlistDomainEventParams(WishWithdrawnEvent.EVENT_NAME, params),
        );
    }
}
