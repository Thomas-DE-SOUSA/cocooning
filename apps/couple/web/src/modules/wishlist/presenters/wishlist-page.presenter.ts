import { presentGiftsSummary } from '@cocooning/couple-client-business-logic/wishlist';
import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    type WishlistPage,
    type WishlistReading,
    WishlistStepEnum,
    type WishlistView,
    WishlistViewEnum,
} from '../view-models/wishlist-screen.view-model';
import { presentGifts } from './gifts.presenter';
import { toWishCard } from './wish-card.presenter';
import { indexWishLabels, presentWishLabels } from './wish-labels.presenter';
import { presentWishlistTabs } from './wishlist-query.presenter';

const redirectTo = (route: string): WishlistPage => ({
    redirectTo: route,
    viewModel: null,
});

// Decision 0036: a refused session goes back to sign-in; without a formed couple there are no wishes (R1).
function presentRefusal(error: ApiError, view: WishlistView): WishlistPage {
    if (error.code === ApiErrorCodeEnum.UNAUTHORIZED) {
        return redirectTo(WebRouterEnum.ACCOUNT_SIGN_IN);
    }
    if (
        error.backendCode === WishlistExceptionCodeEnum.WISH_COUPLE_NOT_PAIRED
    ) {
        return redirectTo(WebRouterEnum.COUPLE_PAIRING);
    }
    return {
        redirectTo: null,
        viewModel: {
            step: WishlistStepEnum.UNAVAILABLE,
            tabs: presentWishlistTabs(view, null),
            error,
        },
    };
}

// R1, R4, R6, R8: one of the three lists of the Wishlist tab, with the count of « À offrir » on its tab.
export function presentWishlistPage(
    view: WishlistView,
    { wishes, claims, labels }: WishlistReading,
): WishlistPage {
    if (wishes !== null && !wishes.success) {
        return presentRefusal(wishes.error, view);
    }
    if (!claims.success) return presentRefusal(claims.error, view);
    if (!labels.success) return presentRefusal(labels.error, view);
    const items = presentWishLabels(labels.value);
    const index = indexWishLabels(items);
    const tabs = presentWishlistTabs(
        view,
        presentGiftsSummary(claims.value.items, []).toBuyCount,
    );
    if (view === WishlistViewEnum.GIFTS || wishes === null) {
        return {
            redirectTo: null,
            viewModel: {
                step: WishlistStepEnum.GIFTS,
                tabs,
                ...presentGifts(claims.value.items, index),
            },
        };
    }
    return {
        redirectTo: null,
        viewModel: {
            step: WishlistStepEnum.WISHES,
            view,
            tabs,
            labels: items,
            cards: wishes.value.items.map((wish) => toWishCard(wish, index)),
        },
    };
}
