import type { GroceryListResponse } from '@cocooning/couple-contract/groceries';
import {
    type GroceryProductEditTarget,
    GroceryProductSheetModeEnum,
} from '../view-models/grocery-aisles-screen.view-model';

// R7: the product held down on the list, with its aisle; a product the last reading no longer has opens nothing.
export function groceryProductTargetOf(
    list: GroceryListResponse,
    productId: string,
): GroceryProductEditTarget | null {
    for (const aisle of list.aisles) {
        const product = aisle.products.find(
            (item) => item.productId === productId,
        );
        if (product === undefined) continue;
        return {
            mode: GroceryProductSheetModeEnum.EDIT,
            productId,
            name: product.name,
            aisleId: aisle.aisleId,
        };
    }
    return null;
}
