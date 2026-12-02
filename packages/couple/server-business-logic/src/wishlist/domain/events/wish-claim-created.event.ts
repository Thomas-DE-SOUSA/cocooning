import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type WishlistEventParams,
    toWishlistDomainEventParams,
} from './wishlist-event-params';

export type WishClaimCreatedData = {
    readonly wishId: string;
};

export class WishClaimCreatedEvent extends DomainEventBase<WishClaimCreatedData> {
    static readonly EVENT_NAME = 'wishlist.wish-claim.created' as const;

    constructor(params: WishlistEventParams<WishClaimCreatedData>) {
        super(
            toWishlistDomainEventParams(
                WishClaimCreatedEvent.EVENT_NAME,
                params,
            ),
        );
    }
}
