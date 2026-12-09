'use server';

import type {
    GroceryAisleFormInput,
    GroceryRefusal,
} from '@cocooning/couple-client-business-logic/groceries';
import type { GroceryAisleResponse } from '@cocooning/couple-contract/groceries';
import type { Result } from '@cocooning/shared-kernel/utils';
import { getServerTranslation } from '@/i18n/server';
import { GROCERIES_NAMESPACE } from '../data/groceries-i18n-namespace';
import { groceriesModule } from '../services/groceries-module.factory';
import { createGroceryAisle } from '../services/grocery-aisle-commands.service';

// R8: the new aisle comes back, so that « Nouveau produit » picks it at once.
export async function groceriesAisleCreateAction(
    input: GroceryAisleFormInput,
): Promise<Result<GroceryAisleResponse, GroceryRefusal>> {
    return createGroceryAisle(
        input,
        await getServerTranslation(GROCERIES_NAMESPACE),
        groceriesModule().createGroceryAisle,
    );
}
