// R5, R8 of outings: the Restaurant label opens the cuisine and is never deleted; the others are the couple's own.
export const OutingLabelKindEnum = {
    RESTAURANT: 'RESTAURANT',
    CUSTOM: 'CUSTOM',
} as const;

export type OutingLabelKind =
    (typeof OutingLabelKindEnum)[keyof typeof OutingLabelKindEnum];
