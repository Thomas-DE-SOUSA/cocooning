import type { LabelColor } from '@cocooning/couple-shared-kernel/enums';
import { DomainEventBase } from '@cocooning/shared-kernel/domain';
import {
    type WishlistEventParams,
    toWishlistDomainEventParams,
} from './wishlist-event-params';

export type WishLabelEditedData = {
    readonly color: LabelColor;
};

// The name belongs to the couple: no event carries it (core.md rule 33).
export class WishLabelEditedEvent extends DomainEventBase<WishLabelEditedData> {
    static readonly EVENT_NAME = 'wishlist.wish-label.edited' as const;

    constructor(params: WishlistEventParams<WishLabelEditedData>) {
        super(
            toWishlistDomainEventParams(
                WishLabelEditedEvent.EVENT_NAME,
                params,
            ),
        );
    }
}
