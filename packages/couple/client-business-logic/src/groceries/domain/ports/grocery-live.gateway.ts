import type { GroceryLiveEvent } from '@cocooning/couple-contract/groceries';
import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';

export type GroceryLiveListener = (event: GroceryLiveEvent) => void;

export type GroceryLiveReconnectListener = () => void;

export type GroceryLiveUnsubscribe = () => void;

// R10, decision 0078: the live signal of one list. The adapter (EventSource, in the web app) hands only events read
// by GroceryLiveEventSchema, and calls onReconnect after a cut so the phone reads the list again.
export abstract class GroceryLiveGateway {
    abstract watch(
        kind: GroceryListKind,
        onEvent: GroceryLiveListener,
        onReconnect: GroceryLiveReconnectListener,
    ): GroceryLiveUnsubscribe;
}
