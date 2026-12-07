// R4 of outings: €, €€ or €€€, the price range the filters read.
export const OutingPriceRangeEnum = {
    LOW: 'LOW',
    MEDIUM: 'MEDIUM',
    HIGH: 'HIGH',
} as const;

export type OutingPriceRange =
    (typeof OutingPriceRangeEnum)[keyof typeof OutingPriceRangeEnum];
