'use server';

import type { GroceryRefusal } from '@cocooning/couple-client-business-logic/groceries';
import type { GroceryListResponse } from '@cocooning/couple-contract/groceries';
import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import type { Result } from '@cocooning/shared-kernel/utils';
import { groceriesModule } from '../services/groceries-module.factory';
import { readGroceryList } from '../services/grocery-list-commands.service';

// R10: the list read again at each live signal, without reloading the page.
export async function groceriesListReadAction(
    kind: GroceryListKind,
): Promise<Result<GroceryListResponse, GroceryRefusal>> {
    return readGroceryList(kind, groceriesModule().getGroceryList);
}
