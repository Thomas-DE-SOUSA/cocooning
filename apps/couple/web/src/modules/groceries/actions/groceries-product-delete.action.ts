'use server';

import type { GroceryRefusal } from '@cocooning/couple-client-business-logic/groceries';
import type { Result } from '@cocooning/shared-kernel/utils';
import { groceriesModule } from '../services/groceries-module.factory';
import { deleteGroceryProduct } from '../services/grocery-product-commands.service';

// R7: out of the three lists.
export async function groceriesProductDeleteAction(
    productId: string,
): Promise<Result<null, GroceryRefusal>> {
    return deleteGroceryProduct(
        productId,
        groceriesModule().deleteGroceryProduct,
    );
}
