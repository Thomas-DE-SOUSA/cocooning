import type { RouteGroup } from '../route-group';

// Decision 0061. The three lists of the Envies section, then one wish, its photo and its claim, told apart by the HTTP
// verb; « Remplir »; labels likewise.
export const WishlistRouteEnum = {
    WISH_LIST_MINE: '/wish-lists/mine',
    WISH_LIST_PARTNER: '/wish-lists/partner',
    WISH_CLAIM_LIST: '/wish-claims',
    WISH_CREATE: '/wishes',
    WISH_GET: '/wishes/:wishId',
    WISH_EDIT: '/wishes/:wishId',
    WISH_DELETE: '/wishes/:wishId',
    WISH_SET_ASIDE: '/wishes/:wishId/set-aside',
    WISH_RESTORE: '/wishes/:wishId/restore',
    WISH_CLAIM: '/wishes/:wishId/claim',
    WISH_UNCLAIM: '/wishes/:wishId/claim',
    WISH_CLAIM_PURCHASE_MARK: '/wishes/:wishId/claim',
    WISH_PHOTO_UPLOAD: '/wishes/:wishId/photo',
    WISH_PHOTO_FILE_GET: '/wishes/:wishId/photo',
    WISH_PHOTO_REMOVE: '/wishes/:wishId/photo',
    WISH_PHOTO_FROM_LINK: '/wishes/:wishId/photo/from-link',
    WISH_LINK_PREVIEW: '/wish-link-previews',
    WISH_LABEL_LIST: '/wish-labels',
    WISH_LABEL_CREATE: '/wish-labels',
    WISH_LABEL_EDIT: '/wish-labels/:wishLabelId',
    WISH_LABEL_DELETE: '/wish-labels/:wishLabelId',
} as const satisfies RouteGroup;
