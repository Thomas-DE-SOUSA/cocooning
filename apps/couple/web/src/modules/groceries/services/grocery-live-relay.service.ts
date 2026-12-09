import { resolveRoute } from '@cocooning/client-infrastructure/shared/http';
import {
    sessionHeaders,
    type SessionTokenProvider,
} from '@cocooning/couple-client-infrastructure/shared';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { groceryListKindOf } from '../presenters/grocery-href.presenter';

export type GroceryLiveRelaySource = {
    readonly kindInput: unknown;
    readonly apiBaseUrl: string;
    readonly getSessionToken: SessionTokenProvider;
    // Aborted when the phone closes the stream: the stream to the API closes with it.
    readonly signal: AbortSignal;
    readonly fetch: typeof fetch;
};

// Decision 0078: the stream is relayed as it comes, never buffered nor kept by a cache or a proxy on the way.
export const GROCERY_LIVE_HEADERS = {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    'X-Accel-Buffering': 'no',
} as const;

const NOT_FOUND = 404;
const UNAUTHORIZED = 401;
const UNAVAILABLE = 503;

const refused = (status: number): Response =>
    new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });

// R10, decision 0078: the browser opens the live stream of a list through the PWA, which sends the session cookie to
// the API and hands back its body as it streams. A refusal of the API keeps its status; EventSource then stops.
export async function relayGroceryLive(
    source: GroceryLiveRelaySource,
): Promise<Response> {
    const kind = groceryListKindOf(source.kindInput);
    if (kind === null) return refused(NOT_FOUND);
    const headers = await sessionHeaders(source.getSessionToken);
    if (!headers.success) return refused(UNAUTHORIZED);
    const url = resolveRoute(
        source.apiBaseUrl,
        ApiRouterEnum.GROCERY_LIST_LIVE,
        { kind },
    );
    try {
        const upstream = await source.fetch(url, {
            headers: { ...headers.value, Accept: 'text/event-stream' },
            signal: source.signal,
            cache: 'no-store',
        });
        if (!upstream.ok || upstream.body === null) {
            return refused(upstream.ok ? UNAVAILABLE : upstream.status);
        }
        return new Response(upstream.body, { headers: GROCERY_LIVE_HEADERS });
    } catch {
        // The API is down or the phone left: EventSource opens the stream again by itself.
        return refused(UNAVAILABLE);
    }
}
