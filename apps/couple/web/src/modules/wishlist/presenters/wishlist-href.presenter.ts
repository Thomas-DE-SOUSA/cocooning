import { resolveRoute } from '@cocooning/client-infrastructure/shared/http';
import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { VIEW_PARAM } from '../data/wishes-section';
import type { WishlistView } from '../view-models/wishlist-screen.view-model';

const SAME_ORIGIN = '';
const PHOTO_VERSION_PARAM = 'v';

// /wishlist?view=: one of the four lists of the Wishlist tab (decisions 0062, 0063).
export const wishlistViewHref = (view: WishlistView): string =>
    `${WebRouterEnum.WISHLIST}?${new URLSearchParams({ [VIEW_PARAM]: view }).toString()}`;

export const wishHref = (wishId: string): string =>
    resolveRoute(SAME_ORIGIN, WebRouterEnum.WISH, { wishId });

export const giftIdeaHref = (giftIdeaId: string): string =>
    resolveRoute(SAME_ORIGIN, WebRouterEnum.GIFT_IDEA, { giftIdeaId });

const versioned = (route: string, photoId: string): string =>
    `${route}?${new URLSearchParams({ [PHOTO_VERSION_PARAM]: photoId }).toString()}`;

// R2: each new photo has a new id, so a new address: the phone never shows the photo it replaced.
export const wishPhotoSrc = (
    wishId: string,
    photoId: string | null,
): string | null =>
    photoId === null
        ? null
        : versioned(
              resolveRoute(SAME_ORIGIN, WebRouterEnum.WISH_PHOTO_FILE, {
                  wishId,
              }),
              photoId,
          );

// R14: the photo of my idea, served like the photo of a wish.
export const giftIdeaPhotoSrc = (
    giftIdeaId: string,
    photoId: string | null,
): string | null =>
    photoId === null
        ? null
        : versioned(
              resolveRoute(SAME_ORIGIN, WebRouterEnum.GIFT_IDEA_PHOTO_FILE, {
                  giftIdeaId,
              }),
              photoId,
          );
