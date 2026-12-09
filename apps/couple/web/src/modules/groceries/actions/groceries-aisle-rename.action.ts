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
import { renameGroceryAisle } from '../services/grocery-aisle-commands.service';

// R8: either partner renames an aisle.
export async function groceriesAisleRenameAction(
    aisleId: string,
    input: GroceryAisleFormInput,
): Promise<Result<GroceryAisleResponse, GroceryRefusal>> {
    return renameGroceryAisle(
        aisleId,
        input,
        await getServerTranslation(GROCERIES_NAMESPACE),
        groceriesModule().renameGroceryAisle,
    );
}
