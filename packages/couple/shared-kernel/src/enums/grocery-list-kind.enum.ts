// R1 of groceries: « Chez nous », shared by the couple, or « Chez moi », one per partner, never seen by the other.
export const GroceryListKindEnum = {
    HOME: 'HOME',
    MINE: 'MINE',
} as const;

export type GroceryListKind =
    (typeof GroceryListKindEnum)[keyof typeof GroceryListKindEnum];
