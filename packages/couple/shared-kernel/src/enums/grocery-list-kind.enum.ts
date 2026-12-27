// R1 of groceries (decision 0086): a list per home, named from who asks: « Chez moi », mine, or « Chez mon âme sœur »,
// the other partner's. Both partners see and change both.
export const GroceryListKindEnum = {
    MINE: 'MINE',
    PARTNER: 'PARTNER',
} as const;

export type GroceryListKind =
    (typeof GroceryListKindEnum)[keyof typeof GroceryListKindEnum];
