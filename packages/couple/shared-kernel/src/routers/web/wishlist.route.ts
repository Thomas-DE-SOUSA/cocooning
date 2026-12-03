import type { RouteGroup } from '../route-group';

// Decisions 0062 and 0063. The Wishlist tab, with the optional query `view` (MINE, PARTNER, GIFTS); a wish opens on its
// own page, under the same tab; its photo comes through a route handler of the PWA.
export const WishlistRouteEnum = {
    WISHLIST: '/wishlist',
    WISH: '/wishlist/:wishId',
    WISH_PHOTO_FILE: '/api/wishes/:wishId/photo',
} as const satisfies RouteGroup;
