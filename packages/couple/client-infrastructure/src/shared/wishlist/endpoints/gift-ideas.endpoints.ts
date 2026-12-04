import { resolveRoute } from '@cocooning/client-infrastructure/shared/http';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';

type GiftIdeaRoute = (giftIdeaId: string) => string;

export type GiftIdeasEndpoints = {
    readonly giftIdeas: string;
    readonly giftIdea: GiftIdeaRoute;
    readonly plan: GiftIdeaRoute;
    readonly purchase: GiftIdeaRoute;
    readonly photo: GiftIdeaRoute;
    readonly photoFromLink: GiftIdeaRoute;
};

// Decision 0067: one idea, its plan and its photo are told apart by the HTTP verb on the same route.
export function resolveGiftIdeasEndpoints(
    apiBaseUrl: string,
): GiftIdeasEndpoints {
    const ofGiftIdea =
        (route: string): GiftIdeaRoute =>
        (giftIdeaId) =>
            resolveRoute(apiBaseUrl, route, { giftIdeaId });
    return {
        giftIdeas: resolveRoute(apiBaseUrl, ApiRouterEnum.GIFT_IDEA_LIST),
        giftIdea: ofGiftIdea(ApiRouterEnum.GIFT_IDEA_GET),
        plan: ofGiftIdea(ApiRouterEnum.GIFT_IDEA_PLAN),
        purchase: ofGiftIdea(ApiRouterEnum.GIFT_IDEA_PURCHASE_MARK),
        photo: ofGiftIdea(ApiRouterEnum.GIFT_IDEA_PHOTO_UPLOAD),
        photoFromLink: ofGiftIdea(ApiRouterEnum.GIFT_IDEA_PHOTO_FROM_LINK),
    };
}
