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

const PUBLIC_V4 = '93.184.215.14';
const PUBLIC_V6 = '2606:2800:21f:cb07:6820:80da:af6b:8b2c';

// A hand-written DNS: each host of the spec resolves to the addresses given; any other host is unknown.
const lookupOf =
    (hosts: Readonly<Record<string, ReadonlyArray<string>>>): AddressLookup =>
    (hostname) => {
        const addresses = hosts[hostname];
        if (addresses === undefined) {
            return Promise.reject(new Error('ENOTFOUND'));
        }
        return Promise.resolve(addresses.map((address) => ({ address })));
    };

const guardResolving = (addresses: ReadonlyArray<string>) =>
    new PublicAddressGuard(FAILURES, lookupOf({ 'shop.example': addresses }));

const forbidden = { code: 'FORBIDDEN' };

describe('Feature: only public addresses are read (decision 0061)', () => {
    describe('Scenario: a shop on the public internet', () => {
        it.each([
            ['an IPv4 address', [PUBLIC_V4]],
            ['an IPv6 address', [PUBLIC_V6]],
            ['both', [PUBLIC_V4, PUBLIC_V6]],
        ])(
            'lets through a host that resolves to %s',
            async (_label, addresses) => {
                await expect(
                    guardResolving(addresses).ensurePublic(
                        new URL('https://shop.example/baskets'),
                    ),
                ).resolves.toBeUndefined();
            },
        );

        it('lets through the IPv4-mapped form of a public address, checked as IPv4', async () => {
            await expect(
                guardResolving([`::ffff:${PUBLIC_V4}`]).ensurePublic(
                    new URL('https://shop.example/'),
                ),
            ).resolves.toBeUndefined();
        });

        it('lets through http as well as https', async () => {
            await expect(
                guardResolving([PUBLIC_V4]).ensurePublic(
                    new URL('http://shop.example/'),
                ),
            ).resolves.toBeUndefined();
        });
    });

    describe('Scenario: an address that leads inside', () => {
        it.each([
            ['the unspecified address', '0.0.0.0'],
            ['a private 10/8 address (the VM network)', '10.0.0.12'],
            ['a Tailscale CGNAT address', '100.101.102.103'],
            ['the loopback', '127.0.0.1'],
            ['another loopback', '127.8.9.10'],
            ['a link-local address (cloud metadata)', '169.254.169.254'],
            ['a docker compose network address', '172.18.0.4'],
            ['a private 192.168/16 address', '192.168.1.1'],
            ['a benchmark address', '198.18.0.1'],
            ['a multicast address', '224.0.0.1'],
            ['the broadcast address', '255.255.255.255'],
            ['the IPv6 loopback', '::1'],
            ['the IPv6 unspecified address', '::'],
            ['an IPv4-mapped loopback', '::ffff:127.0.0.1'],
            ['an IPv4-mapped private address', '::ffff:10.0.0.1'],
            ['an IPv4-mapped Tailscale address', '::ffff:100.64.0.1'],
            ['a NAT64 address', '64:ff9b::a00:1'],
            ['a 6to4 address', '2002:a00:1::1'],
            ['a Tailscale IPv6 address', 'fd7a:115c:a1e0::1'],
            ['a unique-local address', 'fc00::1'],
            ['an IPv6 link-local address', 'fe80::1'],
            ['an IPv6 multicast address', 'ff02::1'],
        ])('refuses a host that resolves to %s', async (_label, address) => {
            await expect(
                guardResolving([address]).ensurePublic(
                    new URL('https://shop.example/'),
                ),
            ).rejects.toMatchObject(forbidden);
        });

        it('refuses a host when one of its addresses is private', async () => {
            await expect(
                guardResolving([PUBLIC_V4, '10.0.0.1']).ensurePublic(
                    new URL('https://shop.example/'),
                ),
            ).rejects.toMatchObject(forbidden);
        });

        it.each([
            ['an IPv4 literal', 'http://127.0.0.1:3000/', '127.0.0.1'],
            ['an IPv4 shorthand', 'http://0x7f.1/', '127.0.0.1'],
            ['an IPv6 literal', 'http://[::1]/', '::1'],
            [
                'an IPv4-mapped IPv6 literal',
                'http://[::ffff:127.0.0.1]/',
                '::ffff:7f00:1',
            ],
        ])('refuses %s, resolved as written', async (_label, url, host) => {
            const guard = new PublicAddressGuard(
                FAILURES,
                lookupOf({ [host]: [host] }),
            );
            await expect(
                guard.ensurePublic(new URL(url)),
            ).rejects.toMatchObject(forbidden);
        });
    });

    describe('Scenario: an address that is not a web page', () => {
        it.each([
            'file:///etc/passwd',
            'ftp://shop.example/a',
            'gopher://shop.example/',
            'data:text/html,hello',
        ])('refuses %s without resolving it', async (url) => {
            const guard = new PublicAddressGuard(FAILURES, lookupOf({}));
            await expect(
                guard.ensurePublic(new URL(url)),
            ).rejects.toMatchObject(forbidden);
        });
    });

    describe('Scenario: a host that does not resolve', () => {
        it.each([
            ['an unknown host', lookupOf({})],
            ['a host without address', lookupOf({ 'shop.example': [] })],
        ])('answers UNREADABLE for %s', async (_label, lookup) => {
            await expect(
                new PublicAddressGuard(FAILURES, lookup).ensurePublic(
                    new URL('https://shop.example/'),
                ),
            ).rejects.toMatchObject({
                code: 'UNREADABLE',
            });
        });
    });
});
