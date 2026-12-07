import type { RouteGroup } from '../route-group';

// Decision 0069. The planned dates and the memories, then one date told apart by the HTTP verb, its actions and its
// memories and their photos; the labels likewise, and the starter set of a couple. Then the places found on OpenStreetMap (R9).
export const OutingsRouteEnum = {
    OUTING_LIST: '/outings',
    OUTING_MEMORY_LIST: '/outing-memories',
    OUTING_CREATE: '/outings',
    OUTING_GET: '/outings/:outingId',
    OUTING_EDIT: '/outings/:outingId',
    OUTING_DELETE: '/outings/:outingId',
    OUTING_SHARE: '/outings/:outingId/share',
    OUTING_MAKE_PRIVATE: '/outings/:outingId/make-private',
    OUTING_MARK_DONE: '/outings/:outingId/done',
    OUTING_REVISIT: '/outings/:outingId/revisit',
    OUTING_MEMORY_EDIT: '/outings/:outingId/memories/:outingMemoryId',
    OUTING_PHOTO_UPLOAD: '/outings/:outingId/photo',
    OUTING_PHOTO_FILE_GET: '/outings/:outingId/photo',
    OUTING_PHOTO_REMOVE: '/outings/:outingId/photo',
    OUTING_PHOTO_FROM_LINK: '/outings/:outingId/photo/from-link',
    OUTING_LINK_PREVIEW: '/outing-link-previews',
    OUTING_MEMORY_PHOTO_UPLOAD:
        '/outings/:outingId/memories/:outingMemoryId/photo',
    OUTING_MEMORY_PHOTO_FILE_GET:
        '/outings/:outingId/memories/:outingMemoryId/photo',
    OUTING_MEMORY_PHOTO_REMOVE:
        '/outings/:outingId/memories/:outingMemoryId/photo',
    OUTING_LABEL_LIST: '/outing-labels',
    OUTING_LABEL_CREATE: '/outing-labels',
    OUTING_LABEL_STARTER_CREATE: '/outing-labels/starter',
    OUTING_LABEL_EDIT: '/outing-labels/:outingLabelId',
    OUTING_LABEL_DELETE: '/outing-labels/:outingLabelId',
    OUTING_PLACE_SEARCH: '/outing-places',
} as const satisfies RouteGroup;
