// What the screens of the wishes send (R5, R7 to R12).
export const WishCommandEnum = {
    CLAIM: 'CLAIM',
    UNCLAIM: 'UNCLAIM',
    MARK_PURCHASED: 'MARK_PURCHASED',
    UNMARK_PURCHASED: 'UNMARK_PURCHASED',
    SET_ASIDE: 'SET_ASIDE',
    RESTORE: 'RESTORE',
    DELETE: 'DELETE',
} as const;

export type WishCommand =
    (typeof WishCommandEnum)[keyof typeof WishCommandEnum];

export const WishCommandFailureFollowUpEnum = {
    SIGN_IN: 'SIGN_IN',
    REFRESH: 'REFRESH',
    NONE: 'NONE',
} as const;

export type WishCommandFailureFollowUp =
    (typeof WishCommandFailureFollowUpEnum)[keyof typeof WishCommandFailureFollowUpEnum];
