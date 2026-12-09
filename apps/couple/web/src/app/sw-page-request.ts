import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';

type PageRequest = {
    readonly mode: string;
    readonly headers: { get(name: string): string | null };
};

const fixedHeadOf = (route: string): string =>
    route.slice(0, route.indexOf(':'));

// The fixed part of each photo route, before its parameter: a photo of the feed, the photo of a wish, a gift idea, a
// date or one of its memories (both under the head of OUTING_PHOTO_FILE); and the live stream of a grocery list.
const COUPLE_PHOTO_PATH_PREFIXES = [
    fixedHeadOf(WebRouterEnum.INSTANT_PHOTO_FILE),
    fixedHeadOf(WebRouterEnum.WISH_PHOTO_FILE),
    fixedHeadOf(WebRouterEnum.GIFT_IDEA_PHOTO_FILE),
    fixedHeadOf(WebRouterEnum.OUTING_PHOTO_FILE),
    fixedHeadOf(WebRouterEnum.GROCERY_LIVE_RELAY),
];

// A page or its RSC payload carries the couple's data read for the session: always from the network (decision 0036).
export function isPageRequest(
    request: PageRequest,
    sameOrigin: boolean,
): boolean {
    if (!sameOrigin) return false;
    return request.mode === 'navigate' || request.headers.get('RSC') === '1';
}

// A photo of the feed, of a wish, of a gift idea or of a date is the couple's data too: never kept by the service worker, so none survives a
// sign-out. The live stream of a grocery list (decision 0078) goes to the network only too: a cache would hold it.
export function isCouplePhotoRequest(
    pathname: string,
    sameOrigin: boolean,
): boolean {
    return (
        sameOrigin &&
        COUPLE_PHOTO_PATH_PREFIXES.some((prefix) => pathname.startsWith(prefix))
    );
}
