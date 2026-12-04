import type { RouteGroup } from '../route-group';

// Decisions 0062, 0063 and 0066. The Wishlist tab, with the optional query `view` (MINE, PARTNER, IDEAS, GIFTS); a wish
// and a gift idea open on their own page, under the same tab; their photo comes through a route handler of the PWA.
export const WishlistRouteEnum = {
    WISHLIST: '/wishlist',
    WISH: '/wishlist/:wishId',
    WISH_PHOTO_FILE: '/api/wishes/:wishId/photo',
    GIFT_IDEA: '/wishlist/ideas/:giftIdeaId',
    GIFT_IDEA_PHOTO_FILE: '/api/gift-ideas/:giftIdeaId/photo',
} as const satisfies RouteGroup;
