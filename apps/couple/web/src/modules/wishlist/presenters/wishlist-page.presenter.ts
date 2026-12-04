import { presentGiftsSummary } from '@cocooning/couple-client-business-logic/wishlist';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type {
    GiftIdeaListResponse,
    WishClaimListResponse,
    WishLabelListResponse,
    WishListResponse,
} from '@cocooning/couple-contract/wishlist';
import {
    type WishlistPage,
    type WishlistReading,
    type WishlistScreenViewModel,
    WishlistStepEnum,
    type WishlistView,
    WishlistViewEnum,
    type WishlistViewTab,
} from '../view-models/wishlist-screen.view-model';
import { toGiftIdeaCard } from './gift-idea-card.presenter';
import { presentGifts } from './gifts.presenter';
import { redirectOfRefusal } from './reading-refusal.presenter';
import { toWishCard } from './wish-card.presenter';
import { indexWishLabels, presentWishLabels } from './wish-labels.presenter';
import { presentWishlistTabs } from './wishlist-query.presenter';

type ReadLists = {
    readonly wishes: WishListResponse | null;
    readonly claims: WishClaimListResponse;
    readonly labels: WishLabelListResponse;
    readonly giftIdeas: GiftIdeaListResponse;
};

// Decision 0036: a refused session goes back to sign-in; without a formed couple there are no wishes (R1).
function presentRefusal(error: ApiError, view: WishlistView): WishlistPage {
    const redirectTo = redirectOfRefusal(error, null);
    if (redirectTo !== null) return { redirectTo, viewModel: null };
    return {
        redirectTo: null,
        viewModel: {
            step: WishlistStepEnum.UNAVAILABLE,
            tabs: presentWishlistTabs(view, null),
            error,
        },
    };
}

function presentScreen(
    view: WishlistView,
    tabs: readonly WishlistViewTab[],
    { wishes, claims, labels, giftIdeas }: ReadLists,
): WishlistScreenViewModel {
    if (view === WishlistViewEnum.IDEAS) {
        const cards = giftIdeas.items.map(toGiftIdeaCard);
        return { step: WishlistStepEnum.IDEAS, tabs, cards };
    }
    const items = presentWishLabels(labels);
    const index = indexWishLabels(items);
    if (view === WishlistViewEnum.GIFTS || wishes === null) {
        const gifts = presentGifts(claims.items, giftIdeas.items, index);
        return { step: WishlistStepEnum.GIFTS, tabs, ...gifts };
    }
    return {
        step: WishlistStepEnum.WISHES,
        view,
        tabs,
        labels: items,
        cards: wishes.items.map((wish) => toWishCard(wish, index)),
    };
}

// R1, R4, R6, R8, R13, R15: one of the four lists of the Wishlist tab, with the count of « À offrir » on its tab.
export function presentWishlistPage(
    view: WishlistView,
    { wishes, claims, labels, giftIdeas }: WishlistReading,
): WishlistPage {
    if (wishes !== null && !wishes.success) {
        return presentRefusal(wishes.error, view);
    }
    if (!claims.success) return presentRefusal(claims.error, view);
    if (!labels.success) return presentRefusal(labels.error, view);
    if (!giftIdeas.success) return presentRefusal(giftIdeas.error, view);
    const tabs = presentWishlistTabs(
        view,
        presentGiftsSummary(claims.value.items, giftIdeas.value.items)
            .toBuyCount,
    );
    return {
        redirectTo: null,
        viewModel: presentScreen(view, tabs, {
            wishes: wishes === null ? null : wishes.value,
            claims: claims.value,
            labels: labels.value,
            giftIdeas: giftIdeas.value,
        }),
    };
}
