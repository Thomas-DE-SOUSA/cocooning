import { resolveRoute } from '@cocooning/client-infrastructure/shared/http';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';

type WishRoute = (wishId: string) => string;

export type WishlistEndpoints = {
    readonly myWishes: string;
    readonly partnerWishes: string;
    readonly myWishClaims: string;
    readonly wishes: string;
    readonly linkPreviews: string;
    readonly wish: WishRoute;
    readonly setAside: WishRoute;
    readonly restore: WishRoute;
    readonly claim: WishRoute;
    readonly photo: WishRoute;
    readonly photoFromLink: WishRoute;
};

// Decision 0061: one wish, its claim and its photo are told apart by the HTTP verb on the same route.
export function resolveWishlistEndpoints(
    apiBaseUrl: string,
): WishlistEndpoints {
    const ofWish =
        (route: string): WishRoute =>
        (wishId) =>
            resolveRoute(apiBaseUrl, route, { wishId });
    return {
        myWishes: resolveRoute(apiBaseUrl, ApiRouterEnum.WISH_LIST_MINE),
        partnerWishes: resolveRoute(
            apiBaseUrl,
            ApiRouterEnum.WISH_LIST_PARTNER,
        ),
        myWishClaims: resolveRoute(apiBaseUrl, ApiRouterEnum.WISH_CLAIM_LIST),
        wishes: resolveRoute(apiBaseUrl, ApiRouterEnum.WISH_CREATE),
        linkPreviews: resolveRoute(apiBaseUrl, ApiRouterEnum.WISH_LINK_PREVIEW),
        wish: ofWish(ApiRouterEnum.WISH_GET),
        setAside: ofWish(ApiRouterEnum.WISH_SET_ASIDE),
        restore: ofWish(ApiRouterEnum.WISH_RESTORE),
        claim: ofWish(ApiRouterEnum.WISH_CLAIM),
        photo: ofWish(ApiRouterEnum.WISH_PHOTO_UPLOAD),
        photoFromLink: ofWish(ApiRouterEnum.WISH_PHOTO_FROM_LINK),
    };
}
