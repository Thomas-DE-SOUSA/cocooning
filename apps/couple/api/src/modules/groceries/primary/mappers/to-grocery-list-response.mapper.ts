import type {
    GroceryListResponse,
    GroceryListSummaryResponse,
} from '@cocooning/couple-contract/groceries';
import type {
    GroceryListProductView,
    GroceryListSummaryView,
    GroceryListView,
} from '@cocooning/couple-server-business-logic/groceries';

const toProductResponse = (product: GroceryListProductView) => ({
    ...product,
    markedAt: product.markedAt === null ? null : product.markedAt.toISOString(),
});

// Dates cross the wire as ISO strings (contracts.md rule 4).
export const toGroceryListResponse = (
    view: GroceryListView,
): GroceryListResponse => ({
    ...view,
    aisles: view.aisles.map((aisle) => ({
        ...aisle,
        products: aisle.products.map(toProductResponse),
    })),
});

export const toGroceryListSummaryResponse = (
    views: ReadonlyArray<GroceryListSummaryView>,
): GroceryListSummaryResponse => ({ items: [...views] });
