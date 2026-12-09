import 'server-only';
import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import type { GroceryListReading } from '../view-models/grocery-list-page.view-model';
import { groceriesModule } from './groceries-module.factory';
import { readListWithStarter } from './grocery-starter.service';

// Read by a grocery list and by « Rayons » with the session cookie of the request (decision 0036).
export function loadGroceryList(
    kind: GroceryListKind,
): Promise<GroceryListReading> {
    return readListWithStarter(groceriesModule(), kind);
}
