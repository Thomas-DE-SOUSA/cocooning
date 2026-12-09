import 'server-only';
import type { GroceryListsReading } from '../view-models/grocery-lists-screen.view-model';
import { groceriesModule } from './groceries-module.factory';

// Read by the Lists tab with the session cookie of the request (decision 0036): the two cards and what is to buy.
export function loadGroceryLists(): Promise<GroceryListsReading> {
    return groceriesModule().getGroceryListSummary.execute();
}
