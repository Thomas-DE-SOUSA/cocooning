import { resolveRoute } from '@cocooning/client-infrastructure/shared/http';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';

type OutingRoute = (outingId: string) => string;

export type OutingsEndpoints = {
    readonly outings: string;
    readonly memories: string;
    readonly outing: OutingRoute;
    readonly share: OutingRoute;
    readonly makePrivate: OutingRoute;
    readonly markDone: OutingRoute;
    readonly revisit: OutingRoute;
    readonly memory: (outingId: string, outingMemoryId: string) => string;
};

// Decision 0069: one date is told apart by the HTTP verb on the same route, its actions each have their own.
export function resolveOutingsEndpoints(apiBaseUrl: string): OutingsEndpoints {
    const ofOuting =
        (route: string): OutingRoute =>
        (outingId) =>
            resolveRoute(apiBaseUrl, route, { outingId });
    return {
        outings: resolveRoute(apiBaseUrl, ApiRouterEnum.OUTING_LIST),
        memories: resolveRoute(apiBaseUrl, ApiRouterEnum.OUTING_MEMORY_LIST),
        outing: ofOuting(ApiRouterEnum.OUTING_GET),
        share: ofOuting(ApiRouterEnum.OUTING_SHARE),
        makePrivate: ofOuting(ApiRouterEnum.OUTING_MAKE_PRIVATE),
        markDone: ofOuting(ApiRouterEnum.OUTING_MARK_DONE),
        revisit: ofOuting(ApiRouterEnum.OUTING_REVISIT),
        memory: (outingId, outingMemoryId) =>
            resolveRoute(apiBaseUrl, ApiRouterEnum.OUTING_MEMORY_EDIT, {
                outingId,
                outingMemoryId,
            }),
    };
}
