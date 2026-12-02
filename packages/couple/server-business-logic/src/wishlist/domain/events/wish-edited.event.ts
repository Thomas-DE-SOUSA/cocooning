import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type WishlistEventParams,
    toWishlistDomainEventParams,
} from './wishlist-event-params';

export class WishEditedEvent extends DomainEventBase<null> {
    static readonly EVENT_NAME = 'wishlist.wish.edited' as const;

    constructor(params: WishlistEventParams<null>) {
        super(toWishlistDomainEventParams(WishEditedEvent.EVENT_NAME, params));
    }
}
