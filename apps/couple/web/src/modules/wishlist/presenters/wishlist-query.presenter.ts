import { VIEW_PARAM } from '../data/wishes-section';
import {
    type WishlistView,
    WishlistViewEnum,
    type WishlistViewTab,
} from '../view-models/wishlist-screen.view-model';
import { wishlistViewHref } from './wishlist-href.presenter';

type SearchParams = Readonly<Record<string, string | string[] | undefined>>;

const VIEWS: readonly string[] = Object.values(WishlistViewEnum);

const isView = (value: unknown): value is WishlistView =>
    typeof value === 'string' && VIEWS.includes(value);

// /lists?section=WISHES&view=: « Mes envies » when the view is missing or unknown.
export function presentWishlistView(searchParams: SearchParams): WishlistView {
    const view = searchParams[VIEW_PARAM];
    return isView(view) ? view : WishlistViewEnum.MINE;
}

// « Mes envies », « Ses envies », « À offrir · N » with N left to buy (R8).
export const presentWishlistTabs = (
    current: WishlistView,
    giftsToBuy: number | null,
): readonly WishlistViewTab[] =>
    Object.values(WishlistViewEnum).map((view) => ({
        view,
        href: wishlistViewHref(view),
        isCurrent: view === current,
        count: view === WishlistViewEnum.GIFTS ? giftsToBuy : null,
    }));
