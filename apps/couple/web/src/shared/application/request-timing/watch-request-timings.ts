import { subscribe, unsubscribe } from 'node:diagnostics_channel';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { toRequestTimingEntry } from './request-timing-entry';

const REQUEST_START_CHANNEL = 'http.server.request.start';
const RESPONSE_FINISH_CHANNEL = 'http.server.response.finish';

type ServerExchange = {
    readonly request: IncomingMessage;
    readonly response: ServerResponse;
};

function isServerExchange(message: unknown): message is ServerExchange {
    return (
        typeof message === 'object' &&
        message !== null &&
        'request' in message &&
        'response' in message
    );
}

// Node publishes the start and the end of every request of its HTTP server: Next is timed without touching a page.
export function watchRequestTimings(
    writeLine: (line: string) => void,
    now: () => number,
): () => void {
    const startedAt = new WeakMap<IncomingMessage, number>();
    const onStart = (message: unknown): void => {
        if (isServerExchange(message)) startedAt.set(message.request, now());
    };
    const onFinish = (message: unknown): void => {
        if (!isServerExchange(message)) return;
        const start = startedAt.get(message.request);
        if (start === undefined) return;
        const finishedAt = now();
        const entry = toRequestTimingEntry(
            message.request,
            message.response.statusCode,
            finishedAt - start,
        );
        if (entry === null) return;
        writeLine(
            JSON.stringify({
                time: finishedAt,
                msg: 'Request finished',
                ...entry,
            }),
        );
    };
    subscribe(REQUEST_START_CHANNEL, onStart);
    subscribe(RESPONSE_FINISH_CHANNEL, onFinish);
    return () => {
        unsubscribe(REQUEST_START_CHANNEL, onStart);
        unsubscribe(RESPONSE_FINISH_CHANNEL, onFinish);
    };
}
