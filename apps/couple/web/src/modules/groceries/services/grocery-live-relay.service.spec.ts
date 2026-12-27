/**
 * @jest-environment node
 */
import { relayGroceryLive } from './grocery-live-relay.service';

type Sent = { readonly url: string; readonly init: RequestInit };

const API = 'http://api.test';

function aFetch(answer: () => Promise<Response>) {
    const sent: Sent[] = [];
    const fetchStub = ((url: string, init: RequestInit) => {
        sent.push({ url, init });
        return answer();
    }) as unknown as typeof fetch;
    return { sent, fetch: fetchStub };
}

const aStream = (text: string) =>
    new ReadableStream<Uint8Array>({
        start(controller) {
            controller.enqueue(new TextEncoder().encode(text));
            controller.close();
        },
    });

const relay = (
    fetchStub: typeof fetch,
    kindInput: unknown = 'PARTNER',
    token: string | null = 'session-token',
) =>
    relayGroceryLive({
        kindInput,
        apiBaseUrl: API,
        getSessionToken: () => Promise.resolve(token),
        signal: new AbortController().signal,
        fetch: fetchStub,
    });

describe('Feature: the live stream of a list relayed by the PWA (R10, decision 0078)', () => {
    it('opens the stream of the API with the session cookie and hands its body back as a stream', async () => {
        const api = aFetch(() =>
            Promise.resolve(
                new Response(aStream('data: {"type":"PRESENCE"}\n\n')),
            ),
        );

        const response = await relay(api.fetch);

        expect(api.sent[0]?.url).toBe(`${API}/grocery-lists/PARTNER/live`);
        expect(api.sent[0]?.init.headers).toEqual(
            expect.objectContaining({
                Cookie: 'cocooning_session=session-token',
            }),
        );
        expect(response.status).toBe(200);
        expect(response.headers.get('Content-Type')).toBe('text/event-stream');
        expect(response.headers.get('Cache-Control')).toBe(
            'no-cache, no-transform',
        );
        expect(response.headers.get('X-Accel-Buffering')).toBe('no');
        expect(await response.text()).toBe('data: {"type":"PRESENCE"}\n\n');
    });

    it('closes the stream of the API when the phone leaves', async () => {
        const api = aFetch(() => Promise.resolve(new Response(aStream(''))));
        const phone = new AbortController();

        await relayGroceryLive({
            kindInput: 'MINE',
            apiBaseUrl: API,
            getSessionToken: () => Promise.resolve('session-token'),
            signal: phone.signal,
            fetch: api.fetch,
        });
        phone.abort();

        expect(api.sent[0]?.init.signal?.aborted).toBe(true);
    });

    it('refuses an unknown list and a missing session without calling the API', async () => {
        const api = aFetch(() => Promise.resolve(new Response(null)));

        expect((await relay(api.fetch, 'THEIRS')).status).toBe(404);
        expect((await relay(api.fetch, 'PARTNER', null)).status).toBe(401);
        expect(api.sent).toEqual([]);
    });

    it('keeps the status of a refusal of the API, and says 503 when it does not answer', async () => {
        const refused = aFetch(() =>
            Promise.resolve(new Response(null, { status: 401 })),
        );
        const down = aFetch(() =>
            Promise.reject(new TypeError('fetch failed')),
        );

        expect((await relay(refused.fetch)).status).toBe(401);
        expect((await relay(down.fetch)).status).toBe(503);
    });
});
