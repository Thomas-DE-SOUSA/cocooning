import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import type { GroceryAisle } from '../../domain/models/grocery-aisle.aggregate';
import type { GroceryMissingProduct } from '../../domain/models/grocery-missing-product';
import type { GroceryProduct } from '../../domain/models/grocery-product.aggregate';

export type GroceryListProductView = {
    readonly productId: string;
    readonly name: string;
    readonly missing: boolean;
    readonly markedBy: string | null;
    readonly markedAt: Date | null;
};

export type GroceryListAisleView = {
    readonly aisleId: string;
    readonly name: string;
    readonly missingCount: number;
    readonly products: ReadonlyArray<GroceryListProductView>;
};

export type GroceryListView = {
    readonly kind: GroceryListKind;
    readonly missingCount: number;
    readonly aisles: ReadonlyArray<GroceryListAisleView>;
};

export type GroceryListContent = {
    readonly aisles: ReadonlyArray<GroceryAisle>;
    readonly products: ReadonlyArray<GroceryProduct>;
    readonly missing: ReadonlyArray<GroceryMissingProduct>;
};

const byName = (left: GroceryProduct, right: GroceryProduct): number =>
    left.name.localeCompare(right.name, 'fr', { sensitivity: 'base' }) ||
    left.id.getValue().localeCompare(right.id.getValue());

const countMissing = (products: ReadonlyArray<GroceryListProductView>) =>
    products.filter(({ missing }) => missing).length;

const toProductView = (
    product: GroceryProduct,
    missing: ReadonlyMap<string, GroceryMissingProduct>,
): GroceryListProductView => {
    const row = missing.get(product.id.getValue()) ?? null;
    return {
        productId: product.id.getValue(),
        name: product.name,
        missing: row !== null,
        markedBy: row === null ? null : row.markedBy,
        markedAt: row === null ? null : row.markedAt,
    };
};

// R3: the aisles in the order of the shop, their products in alphabetical order, and how many are missing.
export const toGroceryListView = (
    kind: GroceryListKind,
    content: GroceryListContent,
): GroceryListView => {
    const missing = new Map(content.missing.map((row) => [row.productId, row]));
    const sorted = [...content.products].sort(byName);
    const aisles = content.aisles.map((aisle): GroceryListAisleView => {
        const products = sorted
            .filter(({ aisleId }) => aisleId === aisle.id.getValue())
            .map((product) => toProductView(product, missing));
        const missingCount = countMissing(products);
        return {
            aisleId: aisle.id.getValue(),
            name: aisle.name,
            missingCount,
            products,
        };
    });
    const missingCount = aisles.reduce(
        (sum, aisle) => sum + aisle.missingCount,
        0,
    );
    return { kind, missingCount, aisles };
};
