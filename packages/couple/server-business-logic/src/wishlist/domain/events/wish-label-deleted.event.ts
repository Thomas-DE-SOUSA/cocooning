import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type WishlistEventParams,
    toWishlistDomainEventParams,
} from './wishlist-event-params';

export class WishLabelDeletedEvent extends DomainEventBase<null> {
    static readonly EVENT_NAME = 'wishlist.wish-label.deleted' as const;

    constructor(params: WishlistEventParams<null>) {
        super(
            toWishlistDomainEventParams(
                WishLabelDeletedEvent.EVENT_NAME,
                params,
            ),
        );
    }
}
