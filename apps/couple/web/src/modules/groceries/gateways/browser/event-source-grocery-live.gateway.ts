import {
    GroceryLiveGateway,
    type GroceryLiveListener,
    type GroceryLiveReconnectListener,
    type GroceryLiveUnsubscribe,
} from '@cocooning/couple-client-business-logic/groceries';
import { parseGroceryLiveEvent } from '@cocooning/couple-client-infrastructure/shared';
import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import { GROCERY_LIVE_RETRY_MS } from '../../data/grocery-live-settings';
import { groceryLiveHref } from '../../presenters/grocery-href.presenter';

export type GroceryEventSourceHandlers = {
    readonly onOpen: () => void;
    readonly onMessage: (data: string) => void;
    readonly onError: () => void;
};

// What the adapter uses of the browser's EventSource, so that a spec can play the stream.
export type GroceryEventSource = {
    readonly isClosed: () => boolean;
    readonly close: () => void;
};

export type OpenGroceryEventSource = (
    url: string,
    handlers: GroceryEventSourceHandlers,
) => GroceryEventSource;

const openBrowserEventSource: OpenGroceryEventSource = (url, handlers) => {
    const source = new EventSource(url);
    source.onopen = handlers.onOpen;
    source.onmessage = (message: MessageEvent<string>) =>
        handlers.onMessage(message.data);
    source.onerror = handlers.onError;
    return {
        isClosed: () => source.readyState === EventSource.CLOSED,
        close: () => source.close(),
    };
};

// R10, decision 0078: the stream of a list through the route handler of the PWA. EventSource reopens a cut stream by
// itself; a refused one (an error status) is closed, and opened again after GROCERY_LIVE_RETRY_MS. After either, the
// list is read again (onReconnect). A message out of contract also reads the list again: something changed.
export class EventSourceGroceryLiveGateway extends GroceryLiveGateway {
    constructor(
        private readonly openSource: OpenGroceryEventSource = openBrowserEventSource,
        private readonly retryMs: number = GROCERY_LIVE_RETRY_MS,
    ) {
        super();
    }

    override watch(
        kind: GroceryListKind,
        onEvent: GroceryLiveListener,
        onReconnect: GroceryLiveReconnectListener,
    ): GroceryLiveUnsubscribe {
        let source: GroceryEventSource | null = null;
        let retry: ReturnType<typeof setTimeout> | null = null;
        let wasCut = false;
        const connect = () => {
            const opened: GroceryEventSource = this.openSource(
                groceryLiveHref(kind),
                {
                    onOpen: () => {
                        if (!wasCut) return;
                        wasCut = false;
                        onReconnect();
                    },
                    onMessage: (data) => {
                        const event = parseGroceryLiveEvent(data);
                        if (event.success) onEvent(event.value);
                        else onReconnect();
                    },
                    onError: () => {
                        wasCut = true;
                        if (!opened.isClosed()) return;
                        opened.close();
                        retry = setTimeout(connect, this.retryMs);
                    },
                },
            );
            source = opened;
        };
        connect();
        return () => {
            if (retry !== null) clearTimeout(retry);
            source?.close();
        };
    }
}
