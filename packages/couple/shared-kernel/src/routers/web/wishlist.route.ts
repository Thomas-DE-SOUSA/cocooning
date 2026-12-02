import type { RouteGroup } from '../route-group';

// Decision 0062. The Envies section is NOTE_LISTS with `section=WISHES` and the optional query `view` (MINE, PARTNER,
// GIFTS); a wish opens on its own page, under the Lists tab; its photo comes through a route handler of the PWA.
export const WishlistRouteEnum = {
    WISH: '/lists/wishes/:wishId',
    WISH_PHOTO_FILE: '/api/wishes/:wishId/photo',
} as const satisfies RouteGroup;
