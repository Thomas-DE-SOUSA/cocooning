'use server';

import type {
    GroceryRefusal,
    NewGroceryProductFormInput,
} from '@cocooning/couple-client-business-logic/groceries';
import type { GroceryProductResponse } from '@cocooning/couple-contract/groceries';
import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import type { Result } from '@cocooning/shared-kernel/utils';
import { getServerTranslation } from '@/i18n/server';
import { GROCERIES_NAMESPACE } from '../data/groceries-i18n-namespace';
import { groceriesModule } from '../services/groceries-module.factory';
import { createGroceryProduct } from '../services/grocery-product-commands.service';

// R6: a name already taken comes back with the product that has it.
export async function groceriesProductCreateAction(
    input: NewGroceryProductFormInput,
    kind: GroceryListKind,
): Promise<Result<GroceryProductResponse, GroceryRefusal>> {
    return createGroceryProduct(
        input,
        kind,
        await getServerTranslation(GROCERIES_NAMESPACE),
        groceriesModule().createGroceryProduct,
    );
}
