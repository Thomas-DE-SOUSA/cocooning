import { isIP } from 'node:net';
import {
    type FetchFunction,
    GuardedFetch,
    type GuardedRequest,
    MAX_REDIRECTS,
} from './guarded-fetch';
import { type AddressLookup, PublicAddressGuard } from './public-address.guard';
import type { WebReadingFailures } from './web-reading-failures';
class ReadingFailure extends Error {
    constructor(
        readonly code: string,
        readonly context: { readonly max: number } | null = null,
    ) {
        super(code);
    }
}

// The failures of this spec, told apart by their code; each context gives its own exceptions.
const FAILURES: WebReadingFailures = {
    forbidden: () => new ReadingFailure('FORBIDDEN'),
    unreadable: () => new ReadingFailure('UNREADABLE'),
    tooLarge: (max) => new ReadingFailure('TOO_LARGE', { max }),
};

const PUBLIC = '93.184.215.14';
const HOSTS: Readonly<Record<string, string>> = {
    'shop.example': PUBLIC,
    'cdn.example': PUBLIC,
    'intranet.example': '10.0.0.5',
};
// As the system resolver, an IP literal resolves to itself.
const lookup: AddressLookup = (hostname) => {
    const address = isIP(hostname) === 0 ? HOSTS[hostname] : hostname;
    return address === undefined
        ? Promise.reject(new Error('ENOTFOUND'))
        : Promise.resolve([{ address }]);
};

const PAGE: GuardedRequest = {
    accept: 'text/html',
    maxBytes: 16,
    overflow: 'truncate',
};
const IMAGE: GuardedRequest = { ...PAGE, overflow: 'refuse' };

const redirectTo =
    (location: string, status = 302) =>
    () =>
        new Response(null, { status, headers: { location } });
const ok =
    (body: string, contentType = 'text/html') =>
    () =>
        new Response(body, { headers: { 'content-type': contentType } });

// The web of the spec, by address; a request is answered by its page, or never (until the deadline aborts it).
const webOf = (pages: Readonly<Record<string, () => Response>>) => {
    const asked: string[] = [];
    const fetchFunction: FetchFunction = (input, init) => {
        const url = input instanceof URL ? input.href : (input as string);
        asked.push(url);
        const page = pages[url];
        if (page !== undefined) return Promise.resolve(page());
        return new Promise((_resolve, reject) => {
            init?.signal?.addEventListener('abort', () =>
                reject(new DOMException('aborted', 'TimeoutError')),
            );
        });
    };
    return { asked, fetchFunction };
};

const guardedFetch = (fetchFunction: FetchFunction, timeoutMs = 1000) =>
    new GuardedFetch(
        new PublicAddressGuard(FAILURES, lookup),
        timeoutMs,
        FAILURES,
        fetchFunction,
    );

describe('Feature: the API reads an address of the couple, guarded at every hop (decision 0061)', () => {
    describe('Scenario: a public page, directly or through public redirects', () => {
        it('reads the page and says where it was read from', async () => {
            const { asked, fetchFunction } = webOf({
                'https://shop.example/a': redirectTo('/b', 301),
                'https://shop.example/b': redirectTo(
                    'https://cdn.example/c',
                    307,
                ),
                'https://cdn.example/c': ok('<p>Baskets</p>'),
            });
            const response = await guardedFetch(fetchFunction).read(
                'https://shop.example/a',
                { ...PAGE, maxBytes: 100 },
            );
            expect(new TextDecoder().decode(response.bytes)).toBe(
                '<p>Baskets</p>',
            );
            expect(response.finalUrl.href).toBe('https://cdn.example/c');
            expect(response.contentType).toBe('text/html');
            expect(asked).toEqual([
                'https://shop.example/a',
                'https://shop.example/b',
                'https://cdn.example/c',
            ]);
        });

        it(`follows ${MAX_REDIRECTS} redirects, and refuses one more with UNREADABLE`, async () => {
            const hops = (count: number) =>
                Object.fromEntries(
                    Array.from({ length: count }, (_unused, index) => [
                        `https://shop.example/${index}`,
                        redirectTo(`/${index + 1}`),
                    ]),
                );
            const within = webOf({
                ...hops(MAX_REDIRECTS),
                [`https://shop.example/${MAX_REDIRECTS}`]: ok('fin'),
            });
            await expect(
                guardedFetch(within.fetchFunction).read(
                    'https://shop.example/0',
                    PAGE,
                ),
            ).resolves.toMatchObject({ contentType: 'text/html' });
            const beyond = webOf(hops(MAX_REDIRECTS + 1));
            await expect(
                guardedFetch(beyond.fetchFunction).read(
                    'https://shop.example/0',
                    PAGE,
                ),
            ).rejects.toMatchObject({
                code: 'UNREADABLE',
            });
        });
    });

    describe('Scenario: an address that leads inside, at any hop', () => {
        it('refuses a private host before asking it anything', async () => {
            const { asked, fetchFunction } = webOf({});
            await expect(
                guardedFetch(fetchFunction).read(
                    'http://intranet.example/',
                    PAGE,
                ),
            ).rejects.toMatchObject({
                code: 'FORBIDDEN',
            });
            expect(asked).toEqual([]);
        });

        it.each([
            ['a private host', 'http://intranet.example/admin'],
            ['the cloud metadata address', 'http://169.254.169.254/latest'],
            ['the loopback', 'http://127.0.0.1:3001/health'],
            ['a file', 'file:///etc/passwd'],
        ])(
            'refuses a redirect to %s without following it',
            async (_label, location) => {
                const { asked, fetchFunction } = webOf({
                    'https://shop.example/a': redirectTo(location),
                });
                await expect(
                    guardedFetch(fetchFunction).read(
                        'https://shop.example/a',
                        PAGE,
                    ),
                ).rejects.toMatchObject({
                    code: 'FORBIDDEN',
                });
                expect(asked).toEqual(['https://shop.example/a']);
            },
        );
    });

    describe('Scenario: a body bounded in size', () => {
        it('cuts a page at maxBytes', async () => {
            const { fetchFunction } = webOf({
                'https://shop.example/': ok('a'.repeat(40)),
            });
            const response = await guardedFetch(fetchFunction).read(
                'https://shop.example/',
                PAGE,
            );
            expect(response.bytes).toHaveLength(PAGE.maxBytes);
        });

        it('reads an image of exactly maxBytes', async () => {
            const { fetchFunction } = webOf({
                'https://shop.example/i': ok('a'.repeat(16), 'image/jpeg'),
            });
            await expect(
                guardedFetch(fetchFunction).read(
                    'https://shop.example/i',
                    IMAGE,
                ),
            ).resolves.toMatchObject({ bytes: new Uint8Array(16).fill(97) });
        });

        it('refuses an image past maxBytes while reading it, with TOO_LARGE', async () => {
            const { fetchFunction } = webOf({
                'https://shop.example/i': ok('a'.repeat(17), 'image/jpeg'),
            });
            await expect(
                guardedFetch(fetchFunction).read(
                    'https://shop.example/i',
                    IMAGE,
                ),
            ).rejects.toMatchObject({
                code: 'TOO_LARGE',
                context: { max: IMAGE.maxBytes },
            });
        });

        it('refuses an image whose declared length is past maxBytes, before reading it', async () => {
            const { fetchFunction } = webOf({
                'https://shop.example/i': () =>
                    new Response('a', {
                        headers: { 'content-length': '999999' },
                    }),
            });
            await expect(
                guardedFetch(fetchFunction).read(
                    'https://shop.example/i',
                    IMAGE,
                ),
            ).rejects.toMatchObject({
                code: 'TOO_LARGE',
            });
        });

        it('reads an empty body as no bytes', async () => {
            const { fetchFunction } = webOf({
                'https://shop.example/': () => new Response(null),
            });
            const response = await guardedFetch(fetchFunction).read(
                'https://shop.example/',
                PAGE,
            );
            expect(response).toMatchObject({ contentType: '' });
            expect(response.bytes).toHaveLength(0);
        });
    });

    describe('Scenario: an address that does not answer well', () => {
        it.each([
            ['an error status', () => new Response('gone', { status: 404 })],
            [
                'a redirect without location',
                () => new Response(null, { status: 302 }),
            ],
        ])('answers UNREADABLE for %s', async (_label, page) => {
            const { fetchFunction } = webOf({ 'https://shop.example/': page });
            await expect(
                guardedFetch(fetchFunction).read('https://shop.example/', PAGE),
            ).rejects.toMatchObject({
                code: 'UNREADABLE',
            });
        });

        it('gives up at the deadline', async () => {
            const { fetchFunction } = webOf({});
            await expect(
                guardedFetch(fetchFunction, 20).read(
                    'https://shop.example/',
                    PAGE,
                ),
            ).rejects.toMatchObject({ name: 'TimeoutError' });
        });
    });
});
