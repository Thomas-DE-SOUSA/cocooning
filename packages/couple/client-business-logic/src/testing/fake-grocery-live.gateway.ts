import type { GroceryLiveEvent } from '@cocooning/couple-contract/groceries';
import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import {
    GroceryLiveGateway,
    type GroceryLiveListener,
    type GroceryLiveReconnectListener,
    type GroceryLiveUnsubscribe,
} from '../groceries/domain/ports/grocery-live.gateway';

type Watcher = {
    readonly kind: GroceryListKind;
    readonly onEvent: GroceryLiveListener;
    readonly onReconnect: GroceryLiveReconnectListener;
};

// The test plays the stream: emit() sends an event to the lists watched, cut() a reconnection; watching stops on
// unsubscribe.
export class FakeGroceryLiveGateway extends GroceryLiveGateway {
    private watchers: Watcher[] = [];

    get watchedKinds(): GroceryListKind[] {
        return this.watchers.map(({ kind }) => kind);
    }

    override watch(
        kind: GroceryListKind,
        onEvent: GroceryLiveListener,
        onReconnect: GroceryLiveReconnectListener,
    ): GroceryLiveUnsubscribe {
        const watcher = { kind, onEvent, onReconnect };
        this.watchers = [...this.watchers, watcher];
        return () => {
            this.watchers = this.watchers.filter((each) => each !== watcher);
        };
    }

    emit(kind: GroceryListKind, event: GroceryLiveEvent): void {
        this.watchersOf(kind).forEach(({ onEvent }) => onEvent(event));
    }

    cut(kind: GroceryListKind): void {
        this.watchersOf(kind).forEach(({ onReconnect }) => onReconnect());
    }

    private watchersOf(kind: GroceryListKind): Watcher[] {
        return this.watchers.filter((watcher) => watcher.kind === kind);
    }
}
