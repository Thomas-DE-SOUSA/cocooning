import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type WishFactData,
    type WishlistEventParams,
    toWishlistDomainEventParams,
} from './wishlist-event-params';

export type WishCreatedData = WishFactData & {
    readonly ownerId: string;
};

// The details and the link belong to the couple and stay out; the title only for the notification (decision 0081).
export class WishCreatedEvent extends DomainEventBase<WishCreatedData> {
    static readonly EVENT_NAME = 'wishlist.wish.created' as const;

    constructor(params: WishlistEventParams<WishCreatedData>) {
        super(toWishlistDomainEventParams(WishCreatedEvent.EVENT_NAME, params));
    }
}
