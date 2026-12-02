import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import {
    type WishResponse,
    WishlistExceptionCodeEnum,
} from '@cocooning/couple-contract/wishlist';
import { toWishFormInput } from '@cocooning/couple-client-business-logic/wishlist';
import { WishStatusEnum } from '@cocooning/couple-shared-kernel/enums';
import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    type WishDetail,
    type WishPage,
    type WishReading,
    WishPageStepEnum,
    type WishRole,
    WishRoleEnum,
    WishSpecEnum,
} from '../view-models/wish-page.view-model';
import { WishSheetModeEnum } from '../view-models/wish-sheet.view-model';
import { WishlistViewEnum } from '../view-models/wishlist-screen.view-model';
import { toWishCard } from './wish-card.presenter';
import { indexWishLabels, presentWishLabels } from './wish-labels.presenter';
import { wishlistViewHref, wishPhotoSrc } from './wishlist-href.presenter';

const LEADING_WWW = /^www\./;
const MY_WISHES = wishlistViewHref(WishlistViewEnum.MINE);

const redirectTo = (route: string): WishPage => ({
    redirectTo: route,
    viewModel: null,
});

// R7, R9: the author never learns of a claim; a wish set aside cannot be claimed, and its claim stays as it is.
function roleOf(wish: WishResponse): WishRole {
    if (wish.isOwner) return WishRoleEnum.OWNER;
    if (wish.status === WishStatusEnum.SET_ASIDE) {
        return WishRoleEnum.SET_ASIDE_BY_PARTNER;
    }
    return wish.claimedByMe
        ? WishRoleEnum.CLAIMED_BY_ME
        : WishRoleEnum.CLAIMABLE;
}

const linkOf = (link: string | null): WishDetail['link'] => {
    if (link === null || !URL.canParse(link)) return null;
    return {
        href: link,
        domain: new URL(link).hostname.replace(LEADING_WWW, ''),
    };
};

const specsOf = (wish: WishResponse): WishDetail['specs'] => {
    const specs = [
        { spec: WishSpecEnum.SHOE_SIZE, value: wish.shoeSize },
        { spec: WishSpecEnum.SIZE, value: wish.size },
        { spec: WishSpecEnum.COLOR, value: wish.color },
    ];
    return specs.every(({ value }) => value === null) ? null : specs;
};

// R5: only the author edits; the sheet starts from the wish as it is, with its photo.
const editionOf = (wish: WishResponse): WishDetail['edition'] =>
    wish.isOwner
        ? {
              mode: WishSheetModeEnum.EDIT,
              wishId: wish.wishId,
              formInput: toWishFormInput(wish),
              photoSrc: wishPhotoSrc(wish.wishId, wish.photoId),
          }
        : null;

function presentRefusal(error: ApiError): WishPage {
    if (error.code === ApiErrorCodeEnum.UNAUTHORIZED) {
        return redirectTo(WebRouterEnum.ACCOUNT_SIGN_IN);
    }
    if (
        error.backendCode === WishlistExceptionCodeEnum.WISH_COUPLE_NOT_PAIRED
    ) {
        return redirectTo(WebRouterEnum.COUPLE_PAIRING);
    }
    if (
        error.code === ApiErrorCodeEnum.NOT_FOUND ||
        error.code === ApiErrorCodeEnum.VALIDATION_ERROR
    ) {
        return redirectTo(MY_WISHES);
    }
    return {
        redirectTo: null,
        viewModel: {
            step: WishPageStepEnum.UNAVAILABLE,
            error,
            backHref: MY_WISHES,
        },
    };
}

// R1 to R9: a wish opened from a grid or « À offrir »; a wish gone or of another couple goes back to « Mes envies ».
export function presentWishPage({ wish, labels }: WishReading): WishPage {
    if (!wish.success) return presentRefusal(wish.error);
    if (!labels.success) return presentRefusal(labels.error);
    const backView = wish.value.isOwner
        ? WishlistViewEnum.MINE
        : WishlistViewEnum.PARTNER;
    const items = presentWishLabels(labels.value);
    const detail: WishDetail = {
        card: toWishCard(wish.value, indexWishLabels(items)),
        role: roleOf(wish.value),
        backView,
        backHref: wishlistViewHref(backView),
        specs: specsOf(wish.value),
        note: wish.value.note,
        link: linkOf(wish.value.link),
        edition: editionOf(wish.value),
        labels: items,
    };
    return {
        redirectTo: null,
        viewModel: { step: WishPageStepEnum.WISH, wish: detail },
    };
}
