import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type WishClaimNoticeData,
    type WishlistEventParams,
    toWishlistDomainEventParams,
} from './wishlist-event-params';

// R10: the relay tells the partner who claimed it, never the author.
export class WishSetAsideEvent extends DomainEventBase<WishClaimNoticeData> {
    static readonly EVENT_NAME = 'wishlist.wish.set-aside' as const;

    constructor(params: WishlistEventParams<WishClaimNoticeData>) {
        super(
            toWishlistDomainEventParams(WishSetAsideEvent.EVENT_NAME, params),
        );
    }
}
