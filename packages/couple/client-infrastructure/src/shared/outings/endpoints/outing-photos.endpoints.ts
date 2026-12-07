import { resolveRoute } from '@cocooning/client-infrastructure/shared/http';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';

type OutingRoute = (outingId: string) => string;

export type OutingPhotosEndpoints = {
    readonly places: string;
    readonly linkPreviews: string;
    readonly photo: OutingRoute;
    readonly photoFromLink: OutingRoute;
    readonly memoryPhoto: (outingId: string, outingMemoryId: string) => string;
};

// Decision 0069: the photo of a date or of a memory is told apart by the HTTP verb on the same route; the places and
// « Remplir » have their own.
export function resolveOutingPhotosEndpoints(
    apiBaseUrl: string,
): OutingPhotosEndpoints {
    const ofOuting =
        (route: string): OutingRoute =>
        (outingId) =>
            resolveRoute(apiBaseUrl, route, { outingId });
    return {
        places: resolveRoute(apiBaseUrl, ApiRouterEnum.OUTING_PLACE_SEARCH),
        linkPreviews: resolveRoute(
            apiBaseUrl,
            ApiRouterEnum.OUTING_LINK_PREVIEW,
        ),
        photo: ofOuting(ApiRouterEnum.OUTING_PHOTO_UPLOAD),
        photoFromLink: ofOuting(ApiRouterEnum.OUTING_PHOTO_FROM_LINK),
        memoryPhoto: (outingId, outingMemoryId) =>
            resolveRoute(apiBaseUrl, ApiRouterEnum.OUTING_MEMORY_PHOTO_UPLOAD, {
                outingId,
                outingMemoryId,
            }),
    };
}
