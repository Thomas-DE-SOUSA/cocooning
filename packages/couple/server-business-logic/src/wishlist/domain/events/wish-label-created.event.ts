import type { LabelColor } from '@cocooning/couple-shared-kernel/enums';
import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type WishlistEventParams,
    toWishlistDomainEventParams,
} from './wishlist-event-params';

export type WishLabelCreatedData = {
    readonly ownerId: string;
    readonly color: LabelColor;
};

// The name belongs to the couple: no event carries it (core.md rule 33).
export class WishLabelCreatedEvent extends DomainEventBase<WishLabelCreatedData> {
    static readonly EVENT_NAME = 'wishlist.wish-label.created' as const;

    constructor(params: WishlistEventParams<WishLabelCreatedData>) {
        super(
            toWishlistDomainEventParams(
                WishLabelCreatedEvent.EVENT_NAME,
                params,
            ),
        );
    }
}
