// R4 of wishlist: « Coup de cœur », « Très envie », « Petite envie »; the lists show HIGH first.
export const WishDesireLevelEnum = {
    HIGH: 'HIGH',
    MEDIUM: 'MEDIUM',
    LOW: 'LOW',
} as const;

export type WishDesireLevel =
    (typeof WishDesireLevelEnum)[keyof typeof WishDesireLevelEnum];
