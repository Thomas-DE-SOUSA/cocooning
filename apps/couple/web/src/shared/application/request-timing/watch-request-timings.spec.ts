/**
 * @jest-environment node
 */
import { channel } from 'node:diagnostics_channel';
import { watchRequestTimings } from './watch-request-timings';

const anExchange = (url: string) => ({
    request: { method: 'GET', url, headers: { rsc: '1' } },
    response: { statusCode: 200 },
});

describe('Feature: time every request of the PWA', () => {
    let lines: string[] = [];
    let current = 0;
    let stop: () => void = () => undefined;

    beforeEach(() => {
        lines = [];
        current = 1_000;
        stop = watchRequestTimings(
            (line) => lines.push(line),
            () => current,
        );
    });

    afterEach(() => stop());

    describe('Scenario: a request starts and finishes', () => {
        it('writes one JSON line with its duration', () => {
            const exchange = anExchange('/agenda?month=2026-12');
            channel('http.server.request.start').publish(exchange);
            current = 1_420;
            channel('http.server.response.finish').publish(exchange);
            expect(lines.map((line) => JSON.parse(line) as unknown)).toEqual([
                {
                    time: 1_420,
                    msg: 'Request finished',
                    kind: 'RSC',
                    method: 'GET',
                    path: '/agenda',
                    status: 200,
                    durationMs: 420,
                },
            ]);
        });
    });

    describe('Scenario: a request whose start was not seen', () => {
        it('writes nothing', () => {
            channel('http.server.response.finish').publish(
                anExchange('/agenda'),
            );
            expect(lines).toEqual([]);
        });
    });

    describe('Scenario: the watch is stopped', () => {
        it('writes nothing more', () => {
            stop();
            const exchange = anExchange('/agenda');
            channel('http.server.request.start').publish(exchange);
            channel('http.server.response.finish').publish(exchange);
            expect(lines).toEqual([]);
        });
    });
});
