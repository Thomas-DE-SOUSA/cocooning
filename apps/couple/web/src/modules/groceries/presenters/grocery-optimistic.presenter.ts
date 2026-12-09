import type { GroceryListResponse } from '@cocooning/couple-contract/groceries';

// The gestures of this phone not yet answered by the API: product -> missing (true) or « on l'a » (false).
export type GroceryPendingToggles = Readonly<Record<string, boolean>>;

const withMissing = (
    list: GroceryListResponse,
    isPending: (productId: string) => boolean,
    missingOf: (productId: string) => boolean,
): GroceryListResponse => ({
    ...list,
    aisles: list.aisles.map((aisle) => ({
        ...aisle,
        products: aisle.products.map((product) =>
            isPending(product.productId)
                ? { ...product, missing: missingOf(product.productId) }
                : product,
        ),
    })),
});

// R2: the list as read by the API, with the gestures still on their way shown at once; a re-read keeps them on top
// until each one is answered. The counts are taken again from the products by presentGroceryList.
export const applyGroceryToggles = (
    list: GroceryListResponse,
    toggles: GroceryPendingToggles,
): GroceryListResponse =>
    Object.keys(toggles).length === 0
        ? list
        : withMissing(
              list,
              (productId) => Object.hasOwn(toggles, productId),
              (productId) => toggles[productId] === true,
          );

// R2: a gesture the API accepted, written into the list read before it, until the next re-read.
export const withGroceryProductMissing = (
    list: GroceryListResponse,
    productId: string,
    missing: boolean,
): GroceryListResponse =>
    withMissing(
        list,
        (id) => id === productId,
        () => missing,
    );
