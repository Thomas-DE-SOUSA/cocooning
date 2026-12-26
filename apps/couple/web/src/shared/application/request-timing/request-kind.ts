import type { IncomingHttpHeaders } from 'node:http';

export const RequestKindEnum = {
    ACTION: 'ACTION',
    PREFETCH: 'PREFETCH',
    RSC: 'RSC',
    ROUTE_HANDLER: 'ROUTE_HANDLER',
    DOCUMENT: 'DOCUMENT',
} as const;

export type RequestKind =
    (typeof RequestKindEnum)[keyof typeof RequestKindEnum];

const ROUTE_HANDLER_PREFIX = '/api/';

// Next marks its own requests by headers: a server action, a prefetch, a navigation or a router.refresh() that reads the RSC payload.
export function requestKindOf(
    headers: IncomingHttpHeaders,
    path: string,
): RequestKind {
    if (headers['next-action'] !== undefined) return RequestKindEnum.ACTION;
    if (headers['next-router-prefetch'] !== undefined)
        return RequestKindEnum.PREFETCH;
    if (headers['rsc'] !== undefined) return RequestKindEnum.RSC;
    if (path.startsWith(ROUTE_HANDLER_PREFIX))
        return RequestKindEnum.ROUTE_HANDLER;
    return RequestKindEnum.DOCUMENT;
}
