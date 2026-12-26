import { AsyncResource } from 'node:async_hooks';
import { Injectable, type NestMiddleware } from '@nestjs/common';
import { DateTimeProvider, Logger } from '@cocooning/shared-kernel/ports';
import type { NextFunction, Request, Response } from 'express';

// The route pattern, never the URL: identifiers stay out of the aggregate and a query string can carry what the couple typed.
function routeOf(request: Request): string | null {
    const route: unknown = request.route;
    if (typeof route !== 'object' || route === null) return null;
    if (!('path' in route) || typeof route.path !== 'string') return null;
    return route.path;
}

// One line per request, guards and filter included: how long the API took, read later to find what feels slow.
@Injectable()
export class RequestTimingMiddleware implements NestMiddleware {
    constructor(
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly logger: Logger,
    ) {
        this.logger.setContext(RequestTimingMiddleware.name);
    }

    use(request: Request, response: Response, next: NextFunction): void {
        const startedAt = this.dateTimeProvider.now().getTime();
        // Bound to the request context, so the line keeps the request id of the request it measures.
        const logFinished = AsyncResource.bind(() => {
            this.logger.info('Request finished', {
                method: request.method,
                route: routeOf(request),
                status: response.statusCode,
                durationMs: this.dateTimeProvider.now().getTime() - startedAt,
            });
        });
        response.once('close', logFinished);
        next();
    }
}
