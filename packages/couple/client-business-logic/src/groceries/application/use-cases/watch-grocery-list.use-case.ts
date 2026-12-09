import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import type {
    GroceryLiveGateway,
    GroceryLiveListener,
    GroceryLiveReconnectListener,
    GroceryLiveUnsubscribe,
} from '../../domain/ports/grocery-live.gateway';

// R10: listen to one list while it is open; the returned function stops listening when the screen leaves it.
export class WatchGroceryListUseCase {
    constructor(private readonly groceryLiveGateway: GroceryLiveGateway) {}

    execute(
        kind: GroceryListKind,
        onEvent: GroceryLiveListener,
        onReconnect: GroceryLiveReconnectListener,
    ): GroceryLiveUnsubscribe {
        return this.groceryLiveGateway.watch(kind, onEvent, onReconnect);
    }
}
