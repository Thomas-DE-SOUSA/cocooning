import type { IncomingMessage } from 'node:http';
import { type RequestKind, requestKindOf } from './request-kind';

export type TimedRequest = Pick<IncomingMessage, 'method' | 'url' | 'headers'>;

export type RequestTimingEntry = {
    readonly kind: RequestKind;
    readonly method: string;
    readonly path: string;
    readonly status: number;
    readonly durationMs: number;
};

const UUID_SEGMENT =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const IDENTIFIER_SEGMENT = ':id';
const NEXT_ASSETS_PREFIX = '/_next/';
const FILE_SEGMENT = /\.[A-Za-z0-9]+$/;

// The query string goes (what the couple typed can travel there) and identifiers become ":id", so a page reads as one line.
function pathPatternOf(url: string): string {
    const queryStart = url.indexOf('?');
    const path = queryStart === -1 ? url : url.slice(0, queryStart);
    return path
        .split('/')
        .map((segment) =>
            UUID_SEGMENT.test(segment) ? IDENTIFIER_SEGMENT : segment,
        )
        .join('/');
}

// Built files (scripts, styles, icons, service worker) come from disk: they say nothing of what feels slow.
function isStaticFile(path: string): boolean {
    return path.startsWith(NEXT_ASSETS_PREFIX) || FILE_SEGMENT.test(path);
}

export function toRequestTimingEntry(
    request: TimedRequest,
    status: number,
    durationMs: number,
): RequestTimingEntry | null {
    if (request.url === undefined || request.method === undefined) return null;
    const path = pathPatternOf(request.url);
    if (isStaticFile(path)) return null;
    return {
        kind: requestKindOf(request.headers, path),
        method: request.method,
        path,
        status,
        durationMs,
    };
}
