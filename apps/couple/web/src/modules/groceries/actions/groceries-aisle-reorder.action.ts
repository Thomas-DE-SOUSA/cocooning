'use server';

import type { GroceryRefusal } from '@cocooning/couple-client-business-logic/groceries';
import type { GroceryAisleListResponse } from '@cocooning/couple-contract/groceries';
import type { Result } from '@cocooning/shared-kernel/utils';
import { groceriesModule } from '../services/groceries-module.factory';
import { reorderGroceryAisles } from '../services/grocery-aisle-commands.service';

// R8: the whole order of the shop.
export async function groceriesAisleReorderAction(
    aisleIds: readonly string[],
): Promise<Result<GroceryAisleListResponse, GroceryRefusal>> {
    return reorderGroceryAisles(
        aisleIds,
        groceriesModule().reorderGroceryAisles,
    );
}
