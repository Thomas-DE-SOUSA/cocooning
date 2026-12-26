import type { IncomingHttpHeaders } from 'node:http';
import { toRequestTimingEntry } from './request-timing-entry';

const A_UUID = '01a2b373-8a45-77aa-ab22-4b9939a84e8c';

const aRequest = (
    method: string,
    url: string,
    headers: IncomingHttpHeaders = {},
) => ({ method, url, headers });

describe('Feature: what a request of the PWA says of its duration', () => {
    describe('Scenario: a page asked by the browser', () => {
        it('keeps the path without its query string', () => {
            expect(
                toRequestTimingEntry(
                    aRequest('GET', '/agenda?day=2026-12-19&month=2026-12'),
                    200,
                    312,
                ),
            ).toEqual({
                kind: 'DOCUMENT',
                method: 'GET',
                path: '/agenda',
                status: 200,
                durationMs: 312,
            });
        });

        it('writes an identifier as ":id"', () => {
            expect(
                toRequestTimingEntry(
                    aRequest('GET', `/wishlist/ideas/${A_UUID}`),
                    200,
                    90,
                )?.path,
            ).toBe('/wishlist/ideas/:id');
        });
    });

    describe('Scenario: what Next asks by itself', () => {
        it.each([
            ['a server action', { 'next-action': 'abc' }, 'ACTION'],
            [
                'a prefetch',
                { 'rsc': '1', 'next-router-prefetch': '1' },
                'PREFETCH',
            ],
            ['a navigation or a refresh', { rsc: '1' }, 'RSC'],
        ])('tells %s', (_name, headers, kind) => {
            expect(
                toRequestTimingEntry(
                    aRequest('POST', '/agenda', headers),
                    200,
                    5,
                )?.kind,
            ).toBe(kind);
        });

        it('tells a route handler of the app', () => {
            expect(
                toRequestTimingEntry(
                    aRequest('GET', `/api/instant-photos/${A_UUID}`),
                    200,
                    40,
                ),
            ).toEqual(
                expect.objectContaining({
                    kind: 'ROUTE_HANDLER',
                    path: '/api/instant-photos/:id',
                }),
            );
        });
    });

    describe('Scenario: a built file', () => {
        it.each([
            '/_next/static/chunks/main.js',
            '/sw.js',
            '/icons/icon-192.png',
        ])('leaves %s out', (url) => {
            expect(
                toRequestTimingEntry(aRequest('GET', url), 200, 1),
            ).toBeNull();
        });
    });
});
