import type {
    GroceryAisleListResponse,
    GroceryAisleResponse,
} from '@cocooning/couple-contract/groceries';
import type { GroceryAisleView } from '@cocooning/couple-server-business-logic/groceries';

// Dates cross the wire as ISO strings (contracts.md rule 4).
export const toGroceryAisleResponse = (
    view: GroceryAisleView,
): GroceryAisleResponse => ({
    ...view,
    updatedAt: view.updatedAt.toISOString(),
});

export const toGroceryAisleListResponse = (
    views: ReadonlyArray<GroceryAisleView>,
): GroceryAisleListResponse => ({
    items: views.map(toGroceryAisleResponse),
});
