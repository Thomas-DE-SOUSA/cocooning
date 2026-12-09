import { SESSION_COOKIE_NAME } from '@cocooning/couple-contract/authentication';
import {
    type GroceryLiveEvent,
    GroceryLiveEventSchema,
} from '@cocooning/couple-contract/groceries';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { partnerSessionToken } from '../shared/app/session-token';

const WAIT_MS = 3_000;
const SILENCE_MS = 300;

const pause = (ms: number) =>
    new Promise<void>((resolve) => {
        setTimeout(resolve, ms);
    });

// A phone on GET /grocery-lists/:kind/live: reads the text/event-stream with fetch and keeps each `data:` parsed by
// the contract, in order. close() aborts the request, as a phone leaving the list.
export class GroceryLiveStream {
    private readonly events: GroceryLiveEvent[] = [];
    private buffer = '';

    private constructor(
        private readonly aborter: AbortController,
        readonly status: number,
        readonly contentType: string | null,
        private readonly body: ReadableStream<Uint8Array> | null,
    ) {}

    static async open(
        baseUrl: string,
        userId: string,
        kind: string,
        now: Date,
    ): Promise<GroceryLiveStream> {
        const aborter = new AbortController();
        const response = await fetch(
            `${baseUrl}${ApiRouterEnum.GROCERY_LIST_LIVE.replace(':kind', kind)}`,
            {
                headers: {
                    Cookie: `${SESSION_COOKIE_NAME}=${partnerSessionToken(userId, now)}`,
                    Accept: 'text/event-stream',
                },
                signal: aborter.signal,
            },
        );
        const stream = new GroceryLiveStream(
            aborter,
            response.status,
            response.headers.get('content-type'),
            response.body,
        );
        stream.read();
        return stream;
    }

    // The events received so far.
    get received(): ReadonlyArray<GroceryLiveEvent> {
        return [...this.events];
    }

    // Waits until `count` events have arrived, or gives what came after WAIT_MS.
    waitFor(count: number): Promise<ReadonlyArray<GroceryLiveEvent>> {
        return this.until(count, Date.now() + WAIT_MS);
    }

    // Lets the server speak if it would, then gives what arrived: proves an event did not come.
    async afterSilence(): Promise<ReadonlyArray<GroceryLiveEvent>> {
        await pause(SILENCE_MS);
        return this.received;
    }

    private async until(
        count: number,
        deadline: number,
    ): Promise<ReadonlyArray<GroceryLiveEvent>> {
        if (this.events.length >= count || Date.now() >= deadline)
            return this.received;
        await pause(20);
        return this.until(count, deadline);
    }

    close(): void {
        this.aborter.abort();
    }

    private read(): void {
        if (this.body === null) return;
        const reader = this.body.getReader();
        const decoder = new TextDecoder();
        const pump = (): Promise<void> =>
            reader.read().then(({ done, value }) => {
                if (done) return;
                this.buffer += decoder.decode(value, { stream: true });
                this.drain();
                return pump();
            });
        pump().catch(() => undefined);
    }

    private drain(): void {
        const blocks = this.buffer.split('\n\n');
        this.buffer = blocks.pop() ?? '';
        blocks
            .flatMap((block) => block.split('\n'))
            .filter((line) => line.startsWith('data: '))
            .forEach((line) =>
                this.events.push(
                    GroceryLiveEventSchema.parse(JSON.parse(line.slice(6))),
                ),
            );
    }
}
