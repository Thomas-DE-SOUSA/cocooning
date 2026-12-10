import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type WishFactData,
    type WishlistEventParams,
    toWishlistDomainEventParams,
} from './wishlist-event-params';

export class WishEditedEvent extends DomainEventBase<WishFactData> {
    static readonly EVENT_NAME = 'wishlist.wish.edited' as const;

    constructor(params: WishlistEventParams<WishFactData>) {
        super(toWishlistDomainEventParams(WishEditedEvent.EVENT_NAME, params));
    }
}
