import type {
    WishLabelListResponse,
    WishLabelResponse,
} from '@cocooning/couple-contract/wishlist';
import type { WishLabelView } from '@cocooning/couple-server-business-logic/wishlist';

// Dates cross the wire as ISO strings (contracts.md rule 4).
export const toWishLabelResponse = (
    view: WishLabelView,
): WishLabelResponse => ({
    ...view,
    updatedAt: view.updatedAt.toISOString(),
});

export const toWishLabelListResponse = (
    views: ReadonlyArray<WishLabelView>,
): WishLabelListResponse => ({
    items: views.map(toWishLabelResponse),
});
