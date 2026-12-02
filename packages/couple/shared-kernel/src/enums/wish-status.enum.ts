// R9 of wishlist: a wish set aside by its author is greyed for the partner and can no longer be claimed.
export const WishStatusEnum = {
    AVAILABLE: 'AVAILABLE',
    SET_ASIDE: 'SET_ASIDE',
} as const;

export type WishStatus = (typeof WishStatusEnum)[keyof typeof WishStatusEnum];
