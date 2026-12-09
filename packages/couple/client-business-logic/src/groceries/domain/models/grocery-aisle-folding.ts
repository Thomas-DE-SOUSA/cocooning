import type { GroceryAisleFolds } from './grocery-aisle-folds.zod';

type FoldableAisle = {
    readonly aisleId: string;
    readonly missingCount: number;
};

// R4: an aisle where everything is there opens folded, unless the partner unfolded it on this phone, and the reverse.
export const isGroceryAisleFolded = (
    aisle: FoldableAisle,
    folds: GroceryAisleFolds,
): boolean =>
    Object.hasOwn(folds, aisle.aisleId)
        ? folds[aisle.aisleId] === true
        : aisle.missingCount === 0;

// R4: touching the title of an aisle folds or unfolds it, and the choice is kept.
export const toggleGroceryAisleFold = (
    folds: GroceryAisleFolds,
    aisle: FoldableAisle,
): GroceryAisleFolds => ({
    ...folds,
    [aisle.aisleId]: !isGroceryAisleFolded(aisle, folds),
});
