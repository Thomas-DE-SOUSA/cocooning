import type { RouteGroup } from '../route-group';

// Decisions 0068 and 0070. The Dates tab, with the optional query `view` (OURS, MINE, MEMORIES); a date opens on its own
// page, under the same tab; the photo of a date and of one of its memories come through route handlers of the PWA.
export const OutingsRouteEnum = {
    OUTINGS: '/dates',
    OUTING: '/dates/:outingId',
    OUTING_PHOTO_FILE: '/api/outings/:outingId/photo',
    OUTING_MEMORY_PHOTO_FILE:
        '/api/outings/:outingId/memories/:outingMemoryId/photo',
} as const satisfies RouteGroup;
