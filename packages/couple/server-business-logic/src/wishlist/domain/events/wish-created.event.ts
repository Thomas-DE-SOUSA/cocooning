import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type WishlistEventParams,
    toWishlistDomainEventParams,
} from './wishlist-event-params';

export type WishCreatedData = {
    readonly ownerId: string;
};

// The title, the details and the link belong to the couple: no event carries them (core.md rule 33).
export class WishCreatedEvent extends DomainEventBase<WishCreatedData> {
    static readonly EVENT_NAME = 'wishlist.wish.created' as const;

    constructor(params: WishlistEventParams<WishCreatedData>) {
        super(toWishlistDomainEventParams(WishCreatedEvent.EVENT_NAME, params));
    }
}
