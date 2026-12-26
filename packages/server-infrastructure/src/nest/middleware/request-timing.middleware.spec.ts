import { EventEmitter } from 'node:events';
import { Writable } from 'node:stream';
import {
    DeterministicDateTimeProvider,
    FakeLoggerAdapter,
} from '@cocooning/shared-kernel/testing';
import type { Request, Response } from 'express';
import { createPinoLogger } from '../../logging/create-pino-logger';
import { PinoLoggerAdapter } from '../../logging/pino-logger.adapter';
import { requestContext } from './request-context';
import { RequestTimingMiddleware } from './request-timing.middleware';

const A_MOMENT = new Date('2026-12-26T18:00:00.000Z');

type FakeExchange = {
    readonly request: Request;
    readonly response: Response;
    readonly respond: (status: number) => void;
};

const anExchange = (method: string, routePath: string | null): FakeExchange => {
    const emitter = new EventEmitter();
    const response = Object.assign(emitter, { statusCode: 200 });
    const request = {
        method,
        route: routePath === null ? undefined : { path: routePath },
    };
    return {
        request: request as unknown as Request,
        response: response as unknown as Response,
        respond: (status) => {
            response.statusCode = status;
            emitter.emit('close');
        },
    };
};

describe('Feature: time every request of the API', () => {
    const clock = new DeterministicDateTimeProvider(A_MOMENT);

    describe('Scenario: a request reaches a route', () => {
        it('logs its method, its route pattern, its status and its duration', () => {
            const logger = new FakeLoggerAdapter();
            const exchange = anExchange(
                'GET',
                '/calendar-events/:calendarEventId',
            );
            new RequestTimingMiddleware(clock, logger).use(
                exchange.request,
                exchange.response,
                () => clock.advanceBy(142),
            );
            exchange.respond(200);
            expect(logger.entries).toEqual([
                {
                    level: 'info',
                    message: 'Request finished',
                    context: {
                        method: 'GET',
                        route: '/calendar-events/:calendarEventId',
                        status: 200,
                        durationMs: 142,
                    },
                },
            ]);
        });

        it('logs nothing before the response is over', () => {
            const logger = new FakeLoggerAdapter();
            const exchange = anExchange('POST', '/flash-messages');
            new RequestTimingMiddleware(clock, logger).use(
                exchange.request,
                exchange.response,
                () => undefined,
            );
            expect(logger.entries).toEqual([]);
        });
    });

    describe('Scenario: no route matches', () => {
        it('logs no path at all', () => {
            const logger = new FakeLoggerAdapter();
            const exchange = anExchange('GET', null);
            new RequestTimingMiddleware(clock, logger).use(
                exchange.request,
                exchange.response,
                () => undefined,
            );
            exchange.respond(404);
            expect(logger.entries[0]?.context).toEqual(
                expect.objectContaining({ route: null, status: 404 }),
            );
        });
    });

    describe('Scenario: the response closes outside the request context', () => {
        it('keeps the request id of the request it measures', () => {
            const lines: Array<Record<string, unknown>> = [];
            const stream = new Writable({
                write(chunk: Buffer, _encoding, done) {
                    lines.push(
                        JSON.parse(chunk.toString()) as Record<string, unknown>,
                    );
                    done();
                },
            });
            const logger = new PinoLoggerAdapter(
                createPinoLogger({ level: 'info', pretty: false }, stream),
            );
            const exchange = anExchange('GET', '/health');
            requestContext.run({ requestId: 'request-1' }, () =>
                new RequestTimingMiddleware(clock, logger).use(
                    exchange.request,
                    exchange.response,
                    () => undefined,
                ),
            );
            exchange.respond(200);
            expect(lines).toEqual([
                expect.objectContaining({
                    msg: 'Request finished',
                    route: '/health',
                    requestId: 'request-1',
                }),
            ]);
        });
    });
});
