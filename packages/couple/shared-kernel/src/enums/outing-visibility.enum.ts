// R1 of outings: « Nos dates », shared by the couple, or « Mes dates », seen by their author only.
export const OutingVisibilityEnum = {
    SHARED: 'SHARED',
    PRIVATE: 'PRIVATE',
} as const;

export type OutingVisibility =
    (typeof OutingVisibilityEnum)[keyof typeof OutingVisibilityEnum];
