import { resolveRoute } from '@cocooning/client-infrastructure/shared/http';
import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    SECTION_PARAM,
    VIEW_PARAM,
    WISHES_SECTION,
} from '../data/wishes-section';
import type { WishlistView } from '../view-models/wishlist-screen.view-model';

const SAME_ORIGIN = '';
const PHOTO_VERSION_PARAM = 'v';

// /lists?section=WISHES&view=: one of the three lists of Envies (decision 0062).
export const wishlistViewHref = (view: WishlistView): string =>
    `${WebRouterEnum.NOTE_LISTS}?${new URLSearchParams({
        [SECTION_PARAM]: WISHES_SECTION,
        [VIEW_PARAM]: view,
    }).toString()}`;

export const wishHref = (wishId: string): string =>
    resolveRoute(SAME_ORIGIN, WebRouterEnum.WISH, { wishId });

// R2: each new photo has a new id, so a new address: the phone never shows the photo it replaced.
export const wishPhotoSrc = (
    wishId: string,
    photoId: string | null,
): string | null => {
    if (photoId === null) return null;
    const route = resolveRoute(SAME_ORIGIN, WebRouterEnum.WISH_PHOTO_FILE, {
        wishId,
    });
    return `${route}?${new URLSearchParams({ [PHOTO_VERSION_PARAM]: photoId }).toString()}`;
};
