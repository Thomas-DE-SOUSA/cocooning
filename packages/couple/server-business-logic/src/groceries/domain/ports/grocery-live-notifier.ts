import type { GroceryChange } from '../models/grocery-change';

// R10, decision 0078: told after each write is committed; it tells the phones watching the lists concerned. A
// « Chez moi » goes to its partner alone, « Chez nous » to both. Never throws: a phone gone is not the writer's fault.
export abstract class GroceryLiveNotifier {
    abstract notify(changes: ReadonlyArray<GroceryChange>): void;
}
