import type { GroceryChange } from '../models/grocery-change';

// R10, decision 0078: told after each write is committed; it tells the phones watching the lists concerned. A list goes
// to every phone of the couple watching that home, both partners included (decision 0087). Never throws: a phone gone
// is not the writer's fault.
export abstract class GroceryLiveNotifier {
    abstract notify(changes: ReadonlyArray<GroceryChange>): void;
}
