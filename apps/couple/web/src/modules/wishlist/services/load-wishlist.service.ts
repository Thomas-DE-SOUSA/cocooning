import 'server-only';
import {
    type WishlistReading,
    type WishlistView,
    WishlistViewEnum,
} from '../view-models/wishlist-screen.view-model';
import { wishlistModule } from './wishlist-module.factory';

// Read by the Wishlist tab with the session cookie of the request (decision 0036): the list shown, the labels, and my
// claims and gift ideas, which count « À offrir » on its tab (R8, R15).
export async function loadWishlist(
    view: WishlistView,
): Promise<WishlistReading> {
    const wishlist = wishlistModule();
    const [wishes, claims, labels, giftIdeas] = await Promise.all([
        readWishesOf(view, wishlist),
        wishlist.listMyWishClaims.execute(),
        wishlist.listWishLabels.execute(),
        wishlist.listMyGiftIdeas.execute(),
    ]);
    return { wishes, claims, labels, giftIdeas };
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
