import { formatEuroCents } from '@cocooning/couple-client-business-logic/shared';
import {
    toWishFormInput,
    wishHeartCount,
} from '@cocooning/couple-client-business-logic/wishlist';
import type { WishResponse } from '@cocooning/couple-contract/wishlist';
import { WishStatusEnum } from '@cocooning/couple-shared-kernel/enums';
import { I18N_CONFIG } from '@/i18n/config';
import {
    type WishCard,
    WishTintEnum,
} from '../view-models/wish-card.view-model';
import { WishSheetModeEnum } from '../view-models/wish-sheet.view-model';
import type { WishLabelIndex } from './wish-labels.presenter';
import { wishHref, wishPhotoSrc } from './wishlist-href.presenter';

export const presentWishPrice = (priceCents: number | null): string | null =>
    priceCents === null
        ? null
        : formatEuroCents(priceCents, I18N_CONFIG.defaultLocale);

// R5: only the author edits; the sheet starts from the wish as it is, with its photo.
const editionOf = (wish: WishResponse): WishCard['edition'] =>
    wish.isOwner
        ? {
              mode: WishSheetModeEnum.EDIT,
              cardId: wish.wishId,
              formInput: toWishFormInput(wish),
              photoSrc: wishPhotoSrc(wish.wishId, wish.photoId),
          }
        : null;

// R4, R6, R9: a wish as a card; a label deleted meanwhile (or none) leaves it neutral.
export function toWishCard(
    wish: WishResponse,
    labels: WishLabelIndex,
): WishCard {
    const label =
        wish.labelId === null ? null : (labels.get(wish.labelId) ?? null);
    return {
        wishId: wish.wishId,
        href: wishHref(wish.wishId),
        title: wish.title,
        price: presentWishPrice(wish.priceCents),
        desireLevel: wish.desireLevel,
        hearts: wishHeartCount(wish.desireLevel),
        tint: label?.color ?? WishTintEnum.NEUTRAL,
        labelId: label?.wishLabelId ?? null,
        labelName: label?.name ?? null,
        photoSrc: wishPhotoSrc(wish.wishId, wish.photoId),
        isSetAside: wish.status === WishStatusEnum.SET_ASIDE,
        claimedByMe: wish.claimedByMe,
        edition: editionOf(wish),
    };
}
