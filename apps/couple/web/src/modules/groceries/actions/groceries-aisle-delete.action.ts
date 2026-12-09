'use server';

import type { GroceryRefusal } from '@cocooning/couple-client-business-logic/groceries';
import type { Result } from '@cocooning/shared-kernel/utils';
import { groceriesModule } from '../services/groceries-module.factory';
import { deleteGroceryAisle } from '../services/grocery-aisle-commands.service';

// R8: an empty aisle only; the refusal says how many products are left.
export async function groceriesAisleDeleteAction(
    aisleId: string,
): Promise<Result<null, GroceryRefusal>> {
    return deleteGroceryAisle(aisleId, groceriesModule().deleteGroceryAisle);
}
