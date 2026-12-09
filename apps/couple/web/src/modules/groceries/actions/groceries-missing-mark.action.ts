'use server';

import type { GroceryRefusal } from '@cocooning/couple-client-business-logic/groceries';
import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import type { Result } from '@cocooning/shared-kernel/utils';
import { groceriesModule } from '../services/groceries-module.factory';
import { toggleGroceryProduct } from '../services/grocery-list-commands.service';

// R2: « Il manque ».
export async function groceriesMissingMarkAction(
    kind: GroceryListKind,
    productId: string,
): Promise<Result<null, GroceryRefusal>> {
    return toggleGroceryProduct(
        kind,
        productId,
        groceriesModule().markGroceryProductMissing,
    );
}
