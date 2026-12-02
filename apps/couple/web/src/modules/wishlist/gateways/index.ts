import { wishlistWishClaimAction } from '../actions/wishlist-wish-claim.action';
import { wishlistWishClaimPurchaseMarkAction } from '../actions/wishlist-wish-claim-purchase-mark.action';
import { wishlistWishDeleteAction } from '../actions/wishlist-wish-delete.action';
import { wishlistWishRestoreAction } from '../actions/wishlist-wish-restore.action';
import { wishlistWishSetAsideAction } from '../actions/wishlist-wish-set-aside.action';
import { wishlistWishUnclaimAction } from '../actions/wishlist-wish-unclaim.action';
import type { WishCommandGateway } from './ports/wish-command.gateway';
import { ServerActionWishCommandGateway } from './server-action/server-action-wish-command.gateway';

export const wishCommandGateway: WishCommandGateway =
    new ServerActionWishCommandGateway({
        claim: wishlistWishClaimAction,
        unclaim: wishlistWishUnclaimAction,
        markPurchased: wishlistWishClaimPurchaseMarkAction,
        setAside: wishlistWishSetAsideAction,
        restore: wishlistWishRestoreAction,
        delete: wishlistWishDeleteAction,
    });
