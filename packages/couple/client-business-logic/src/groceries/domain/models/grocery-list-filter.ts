// R3: the segment of a list, « Tout » or « À acheter » (only the missing products, aisles with none hidden).
export const GroceryListFilterEnum = {
    ALL: 'ALL',
    TO_BUY: 'TO_BUY',
} as const;

export type GroceryListFilter =
    (typeof GroceryListFilterEnum)[keyof typeof GroceryListFilterEnum];
