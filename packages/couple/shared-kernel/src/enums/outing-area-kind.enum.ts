// R10 of outings: where a date is, read from its address; a Paris district carries its number.
export const OutingAreaKindEnum = {
    PARIS_DISTRICT: 'PARIS_DISTRICT',
    AROUND_PARIS: 'AROUND_PARIS',
    FRANCE: 'FRANCE',
    WORLD: 'WORLD',
} as const;

export type OutingAreaKind =
    (typeof OutingAreaKindEnum)[keyof typeof OutingAreaKindEnum];
