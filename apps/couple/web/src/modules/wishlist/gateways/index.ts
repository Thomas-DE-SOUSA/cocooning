import { wishlistWishClaimAction } from '../actions/wishlist-wish-claim.action';
import { wishlistWishClaimPurchaseMarkAction } from '../actions/wishlist-wish-claim-purchase-mark.action';
import { wishlistWishDeleteAction } from '../actions/wishlist-wish-delete.action';
import { wishlistWishRestoreAction } from '../actions/wishlist-wish-restore.action';
import { wishlistWishSetAsideAction } from '../actions/wishlist-wish-set-aside.action';
import { wishlistWishUnclaimAction } from '../actions/wishlist-wish-unclaim.action';
import { wishlistWishCreateAction } from '../actions/wishlist-wish-create.action';
import { wishlistWishEditAction } from '../actions/wishlist-wish-edit.action';
import { wishlistWishLabelCreateAction } from '../actions/wishlist-wish-label-create.action';
import { wishlistWishLinkPreviewAction } from '../actions/wishlist-wish-link-preview.action';
import { wishlistWishPhotoFromLinkAction } from '../actions/wishlist-wish-photo-from-link.action';
import { wishlistWishPhotoRemoveAction } from '../actions/wishlist-wish-photo-remove.action';
import { wishlistWishPhotoUploadAction } from '../actions/wishlist-wish-photo-upload.action';
import type { WishCommandGateway } from './ports/wish-command.gateway';
import type { WishSheetGateway } from './ports/wish-sheet.gateway';
import { ServerActionWishCommandGateway } from './server-action/server-action-wish-command.gateway';
import { ServerActionWishSheetGateway } from './server-action/server-action-wish-sheet.gateway';

export const wishCommandGateway: WishCommandGateway =
    new ServerActionWishCommandGateway({
        claim: wishlistWishClaimAction,
        unclaim: wishlistWishUnclaimAction,
        markPurchased: wishlistWishClaimPurchaseMarkAction,
        setAside: wishlistWishSetAsideAction,
        restore: wishlistWishRestoreAction,
        delete: wishlistWishDeleteAction,
    });

export const wishSheetGateway: WishSheetGateway =
    new ServerActionWishSheetGateway({
        create: wishlistWishCreateAction,
        edit: wishlistWishEditAction,
        uploadPhoto: wishlistWishPhotoUploadAction,
        setPhotoFromLink: wishlistWishPhotoFromLinkAction,
        removePhoto: wishlistWishPhotoRemoveAction,
        previewLink: wishlistWishLinkPreviewAction,
        createLabel: wishlistWishLabelCreateAction,
    });
