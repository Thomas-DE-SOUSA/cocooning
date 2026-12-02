import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type WishClaimNoticeData,
    type WishlistEventParams,
    toWishlistDomainEventParams,
} from './wishlist-event-params';

// R11: the relay tells the partner who claimed it, never the author.
export class WishRestoredEvent extends DomainEventBase<WishClaimNoticeData> {
    static readonly EVENT_NAME = 'wishlist.wish.restored' as const;

    constructor(params: WishlistEventParams<WishClaimNoticeData>) {
        super(
            toWishlistDomainEventParams(WishRestoredEvent.EVENT_NAME, params),
        );
    }
}
