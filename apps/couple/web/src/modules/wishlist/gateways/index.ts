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
import { wishlistGiftIdeaCreateAction } from '../actions/wishlist-gift-idea-create.action';
import { wishlistGiftIdeaDeleteAction } from '../actions/wishlist-gift-idea-delete.action';
import { wishlistGiftIdeaEditAction } from '../actions/wishlist-gift-idea-edit.action';
import { wishlistGiftIdeaPhotoFromLinkAction } from '../actions/wishlist-gift-idea-photo-from-link.action';
import { wishlistGiftIdeaPhotoRemoveAction } from '../actions/wishlist-gift-idea-photo-remove.action';
import { wishlistGiftIdeaPhotoUploadAction } from '../actions/wishlist-gift-idea-photo-upload.action';
import { wishlistGiftIdeaPlanAction } from '../actions/wishlist-gift-idea-plan.action';
import { wishlistGiftIdeaPurchaseMarkAction } from '../actions/wishlist-gift-idea-purchase-mark.action';
import { wishlistGiftIdeaUnplanAction } from '../actions/wishlist-gift-idea-unplan.action';
import type { CardSheetGateway } from './ports/card-sheet.gateway';
import type { GiftIdeaCommandGateway } from './ports/gift-idea-command.gateway';
import type { WishCommandGateway } from './ports/wish-command.gateway';
import type { WishSheetGateway } from './ports/wish-sheet.gateway';
import { ServerActionGiftIdeaCommandGateway } from './server-action/server-action-gift-idea-command.gateway';
import { ServerActionGiftIdeaSheetGateway } from './server-action/server-action-gift-idea-sheet.gateway';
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

export const giftIdeaCommandGateway: GiftIdeaCommandGateway =
    new ServerActionGiftIdeaCommandGateway({
        plan: wishlistGiftIdeaPlanAction,
        unplan: wishlistGiftIdeaUnplanAction,
        markPurchased: wishlistGiftIdeaPurchaseMarkAction,
        delete: wishlistGiftIdeaDeleteAction,
    });

export const giftIdeaSheetGateway: CardSheetGateway =
    new ServerActionGiftIdeaSheetGateway({
        create: wishlistGiftIdeaCreateAction,
        edit: wishlistGiftIdeaEditAction,
        uploadPhoto: wishlistGiftIdeaPhotoUploadAction,
        setPhotoFromLink: wishlistGiftIdeaPhotoFromLinkAction,
        removePhoto: wishlistGiftIdeaPhotoRemoveAction,
        previewLink: wishlistWishLinkPreviewAction,
    });
