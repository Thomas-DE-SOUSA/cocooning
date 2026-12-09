import type { GroceryProductResponse } from '@cocooning/couple-contract/groceries';
import type { GroceryProductView } from '@cocooning/couple-server-business-logic/groceries';

// Dates cross the wire as ISO strings (contracts.md rule 4).
export const toGroceryProductResponse = (
    view: GroceryProductView,
): GroceryProductResponse => ({
    ...view,
    updatedAt: view.updatedAt.toISOString(),
});
