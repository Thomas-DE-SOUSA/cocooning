import 'server-only';
import {
    type WishlistReading,
    type WishlistView,
    WishlistViewEnum,
} from '../view-models/wishlist-screen.view-model';
import { wishlistModule } from './wishlist-module.factory';

// Read by the Envies section with the session cookie of the request (decision 0036): the list shown, the claims that
// count « À offrir » on its tab, and the labels.
export async function loadWishlist(
    view: WishlistView,
): Promise<WishlistReading> {
    const wishlist = wishlistModule();
    const [wishes, claims, labels] = await Promise.all([
        readWishesOf(view, wishlist),
        wishlist.listMyWishClaims.execute(),
        wishlist.listWishLabels.execute(),
    ]);
    return { wishes, claims, labels };
}

function readWishesOf(
    view: WishlistView,
    wishlist: ReturnType<typeof wishlistModule>,
): Promise<WishlistReading['wishes']> {
    if (view === WishlistViewEnum.MINE) return wishlist.listMyWishes.execute();
    if (view === WishlistViewEnum.PARTNER) {
        return wishlist.listPartnerWishes.execute();
    }
    return Promise.resolve(null);
}
