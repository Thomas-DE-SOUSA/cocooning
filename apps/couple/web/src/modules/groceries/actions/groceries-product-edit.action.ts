'use server';

import type {
    GroceryProductFormInput,
    GroceryRefusal,
} from '@cocooning/couple-client-business-logic/groceries';
import type { GroceryProductResponse } from '@cocooning/couple-contract/groceries';
import type { Result } from '@cocooning/shared-kernel/utils';
import { getServerTranslation } from '@/i18n/server';
import { GROCERIES_NAMESPACE } from '../data/groceries-i18n-namespace';
import { groceriesModule } from '../services/groceries-module.factory';
import { editGroceryProduct } from '../services/grocery-product-commands.service';

// R7: renamed or moved to another aisle.
export async function groceriesProductEditAction(
    productId: string,
    input: GroceryProductFormInput,
): Promise<Result<GroceryProductResponse, GroceryRefusal>> {
    return editGroceryProduct(
        productId,
        input,
        await getServerTranslation(GROCERIES_NAMESPACE),
        groceriesModule().editGroceryProduct,
    );
}
