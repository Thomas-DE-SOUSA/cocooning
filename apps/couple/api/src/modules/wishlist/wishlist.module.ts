import { Module } from '@nestjs/common';
import { WishlistServiceModule } from './wishlist-service.module';
import { WishlistCoupleGuard } from './primary/couple';
import {
    ClaimWishController,
    CreateWishController,
    CreateWishLabelController,
    DeleteWishController,
    DeleteWishLabelController,
    EditWishController,
    EditWishLabelController,
    GetWishController,
    GetWishPhotoFileController,
    ListMyWishClaimsController,
    ListMyWishesController,
    ListPartnerWishesController,
    ListWishLabelsController,
    MarkWishClaimPurchasedController,
    RemoveWishPhotoController,
    RestoreWishController,
    SetWishAsideController,
    UnclaimWishController,
    UploadWishPhotoController,
} from './primary/controllers';

@Module({
    imports: [WishlistServiceModule],
    controllers: [
        ListMyWishesController,
        ListPartnerWishesController,
        ListMyWishClaimsController,
        CreateWishController,
        GetWishController,
        GetWishPhotoFileController,
        EditWishController,
        SetWishAsideController,
        RestoreWishController,
        DeleteWishController,
        UploadWishPhotoController,
        GetWishPhotoFileController,
        RemoveWishPhotoController,
        ClaimWishController,
        UnclaimWishController,
        MarkWishClaimPurchasedController,
        ListWishLabelsController,
        CreateWishLabelController,
        EditWishLabelController,
        DeleteWishLabelController,
    ],
    providers: [WishlistCoupleGuard],
})
export class WishlistModule {}
