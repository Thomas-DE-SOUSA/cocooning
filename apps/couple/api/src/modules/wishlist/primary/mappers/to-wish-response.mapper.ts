import type {
    WishClaimListResponse,
    WishClaimResponse,
    WishListResponse,
    WishResponse,
} from '@cocooning/couple-contract/wishlist';
import type {
    WishClaimView,
    WishView,
} from '@cocooning/couple-server-business-logic/wishlist';

// Dates cross the wire as ISO strings (contracts.md rule 4).
export const toWishResponse = (view: WishView): WishResponse => ({
    ...view,
    updatedAt: view.updatedAt.toISOString(),
});

export const toWishListResponse = (
    views: ReadonlyArray<WishView>,
): WishListResponse => ({ items: views.map(toWishResponse) });

export const toWishClaimResponse = (
    view: WishClaimView,
): WishClaimResponse => ({
    ...view,
    updatedAt: view.updatedAt.toISOString(),
});

export const toWishClaimListResponse = (
    views: ReadonlyArray<WishClaimView>,
): WishClaimListResponse => ({ items: views.map(toWishClaimResponse) });
