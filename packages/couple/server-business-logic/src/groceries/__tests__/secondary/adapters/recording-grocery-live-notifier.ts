import type { GroceryChange } from '../../../domain/models/grocery-change';
import { GroceryLiveNotifier } from '../../../domain/ports/grocery-live-notifier';

// Records what the use cases tell the phones, in order.
export class RecordingGroceryLiveNotifier extends GroceryLiveNotifier {
    private recorded: ReadonlyArray<GroceryChange> = [];

    get changes(): ReadonlyArray<GroceryChange> {
        return this.recorded;
    }

    override notify(changes: ReadonlyArray<GroceryChange>): void {
        this.recorded = [...this.recorded, ...changes];
    }
}
