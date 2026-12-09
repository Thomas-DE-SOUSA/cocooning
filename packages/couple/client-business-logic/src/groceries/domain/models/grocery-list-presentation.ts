import type { GroceryListResponse } from '@cocooning/couple-contract/groceries';
import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import { isGroceryAisleFolded } from './grocery-aisle-folding';
import type { GroceryAisleFolds } from './grocery-aisle-folds.zod';
import type { GroceryListAisle, GroceryListProduct } from './grocery-list';
import {
    type GroceryListFilter,
    GroceryListFilterEnum,
} from './grocery-list-filter';

// An aisle as the list shows it: its products, how many are missing (0 is « tout est là ») and whether it is folded.
export type GroceryAisleSection = GroceryListAisle & {
    readonly folded: boolean;
};

export type GroceryListPresentation = {
    readonly kind: GroceryListKind;
    readonly missingCount: number;
    readonly aisles: ReadonlyArray<GroceryAisleSection>;
};

const byName = (left: GroceryListProduct, right: GroceryListProduct) =>
    left.name.localeCompare(right.name, 'fr', { sensitivity: 'base' }) ||
    left.productId.localeCompare(right.productId);

const countMissing = (products: ReadonlyArray<GroceryListProduct>) =>
    products.filter(({ missing }) => missing).length;

const toSection = (
    aisle: GroceryListAisle,
    filter: GroceryListFilter,
    folds: GroceryAisleFolds,
): GroceryAisleSection => {
    const sorted = [...aisle.products].sort(byName);
    const missingCount = countMissing(sorted);
    const products =
        filter === GroceryListFilterEnum.TO_BUY
            ? sorted.filter(({ missing }) => missing)
            : sorted;
    const counted = { ...aisle, missingCount, products };
    return { ...counted, folded: isGroceryAisleFolded(counted, folds) };
};

// R3 and R4: the aisles in the couple's order, their products by name, the counts taken from the products themselves;
// « À acheter » keeps only the missing products and hides the aisles where everything is there.
export const presentGroceryList = (
    list: GroceryListResponse,
    filter: GroceryListFilter,
    folds: GroceryAisleFolds,
): GroceryListPresentation => {
    const sections = list.aisles.map((aisle) =>
        toSection(aisle, filter, folds),
    );
    const missingCount = sections.reduce(
        (sum, section) => sum + section.missingCount,
        0,
    );
    const aisles =
        filter === GroceryListFilterEnum.TO_BUY
            ? sections.filter((section) => section.missingCount > 0)
            : sections;
    return { kind: list.kind, missingCount, aisles };
};
