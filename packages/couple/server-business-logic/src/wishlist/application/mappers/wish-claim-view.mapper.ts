import type { ClaimedWish } from '../../domain/services/claimed-wishes.service';
import { type WishView, toWishView } from './wish-view.mapper';

// R8: an item of « À offrir », seen by the partner who claimed it only; the status shows a wish set aside (R10).
export type WishClaimView = WishView & {
    readonly wishClaimId: string;
    readonly purchased: boolean;
};

export const toWishClaimView = (
    { claim, wish }: ClaimedWish,
    readerId: string,
): WishClaimView => {
    const { id, wishId, purchased } = claim.toSnapshot();
    return {
        ...toWishView(wish, readerId, [wishId]),
        wishClaimId: id,
        purchased,
    };
};

export const toWishClaimViews = (
    claimedWishes: ReadonlyArray<ClaimedWish>,
    readerId: string,
): ReadonlyArray<WishClaimView> =>
    claimedWishes.map((claimedWish) => toWishClaimView(claimedWish, readerId));
