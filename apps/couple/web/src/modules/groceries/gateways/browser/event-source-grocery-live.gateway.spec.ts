import type { GroceryLiveEvent } from '@cocooning/couple-contract/groceries';
import type {
    GroceryEventSource,
    GroceryEventSourceHandlers,
} from './event-source-grocery-live.gateway';
import { EventSourceGroceryLiveGateway } from './event-source-grocery-live.gateway';

const RETRY_MS = 1_000;

// Plays the browser's EventSource: each opening is kept with its handlers, the spec sends what the stream would.
class FakeEventSources {
    readonly opened: Array<{
        readonly url: string;
        readonly handlers: GroceryEventSourceHandlers;
        closed: boolean;
        refused: boolean;
    }> = [];

    readonly open = (
        url: string,
        handlers: GroceryEventSourceHandlers,
    ): GroceryEventSource => {
        const source = { url, handlers, closed: false, refused: false };
        this.opened.push(source);
        return {
            isClosed: () => source.refused,
            close: () => {
                source.closed = true;
            },
        };
    };

    last() {
        const source = this.opened.at(-1);
        if (source === undefined) throw new Error('No stream opened');
        return source;
    }
}

function watchHome(sources: FakeEventSources) {
    const gateway = new EventSourceGroceryLiveGateway(sources.open, RETRY_MS);
    const events: GroceryLiveEvent[] = [];
    const rereads: string[] = [];
    const stop = gateway.watch(
        'PARTNER',
        (event) => events.push(event),
        () => rereads.push('reread'),
    );
    return { events, rereads, stop };
}

describe('Feature: the live stream of a list in the browser (R10, decision 0078)', () => {
    afterEach(() => jest.useRealTimers());

    it('opens the route of the PWA and hands each event read by its contract', () => {
        const sources = new FakeEventSources();
        const { events, rereads } = watchHome(sources);

        sources.last().handlers.onOpen();
        sources
            .last()
            .handlers.onMessage('{"type":"PRESENCE","partnerPresent":true}');

        expect(sources.last().url).toBe('/api/grocery-lists/PARTNER/live');
        expect(events).toEqual([{ type: 'PRESENCE', partnerPresent: true }]);
        expect(rereads).toEqual([]);
    });

    it('reads the list again after a message out of contract', () => {
        const sources = new FakeEventSources();
        const { events, rereads } = watchHome(sources);

        sources.last().handlers.onMessage('{"type":"NAME","name":"Lait"}');

        expect(events).toEqual([]);
        expect(rereads).toEqual(['reread']);
    });

    it('reads the list again once the browser reopened a cut stream', () => {
        const sources = new FakeEventSources();
        const { rereads } = watchHome(sources);

        sources.last().handlers.onError();
        sources.last().handlers.onOpen();

        expect(sources.opened).toHaveLength(1);
        expect(rereads).toEqual(['reread']);
    });

    it('opens a refused stream again after a while, then reads the list again', () => {
        jest.useFakeTimers();
        const sources = new FakeEventSources();
        const { rereads } = watchHome(sources);

        sources.last().refused = true;
        sources.last().handlers.onError();
        expect(sources.last().closed).toBe(true);
        jest.advanceTimersByTime(RETRY_MS);
        sources.last().handlers.onOpen();

        expect(sources.opened).toHaveLength(2);
        expect(rereads).toEqual(['reread']);
    });

    it('closes the stream and forgets the retry when the screen leaves', () => {
        jest.useFakeTimers();
        const sources = new FakeEventSources();
        const { stop } = watchHome(sources);

        sources.last().refused = true;
        sources.last().handlers.onError();
        stop();
        jest.advanceTimersByTime(RETRY_MS);

        expect(sources.opened).toHaveLength(1);
        expect(sources.last().closed).toBe(true);
    });
});
