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
    ListMyWishClaimsController,
    ListMyWishesController,
    ListPartnerWishesController,
    ListWishLabelsController,
    MarkWishClaimPurchasedController,
    RestoreWishController,
    SetWishAsideController,
    UnclaimWishController,
} from './primary/controllers';

@Module({
    imports: [WishlistServiceModule],
    controllers: [
        ListMyWishesController,
        ListPartnerWishesController,
        ListMyWishClaimsController,
        CreateWishController,
        GetWishController,
        EditWishController,
        SetWishAsideController,
        RestoreWishController,
        DeleteWishController,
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
