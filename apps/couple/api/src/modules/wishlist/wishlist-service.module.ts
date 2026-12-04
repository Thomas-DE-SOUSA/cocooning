import { Module } from '@nestjs/common';
import {
    CreateWishUseCase,
    DeleteWishUseCase,
    EditWishUseCase,
    GetWishUseCase,
    ListMyWishesUseCase,
    ListPartnerWishesUseCase,
    PairedCoupleProvider,
    RestoreWishUseCase,
    SetWishAsideUseCase,
    WishlistCoupleGuardService,
} from '@cocooning/couple-server-business-logic/wishlist';
import { WishlistSecondaryModule } from './wishlist-secondary.module';
import { CLAIM_USE_CASES } from './wishlist-claim-use-cases';
import { GIFT_IDEA_USE_CASES } from './wishlist-gift-idea-use-cases';
import { LABEL_USE_CASES } from './wishlist-label-use-cases';
import { PHOTO_USE_CASES } from './wishlist-photo-use-cases';
import { wishlistUseCase } from './wishlist-use-case.factory';

const statusChange = <T>(
    token: new (
        ...args: ConstructorParameters<typeof SetWishAsideUseCase>
    ) => T,
) =>
    wishlistUseCase(
        token,
        (d) =>
            new token(
                d.repository,
                d.preconditions,
                d.claimRepository,
                d.clock,
                d.publishing,
            ),
    );

const useCases = [
    wishlistUseCase(
        ListMyWishesUseCase,
        (d) => new ListMyWishesUseCase(d.repository),
    ),
    wishlistUseCase(
        ListPartnerWishesUseCase,
        (d) => new ListPartnerWishesUseCase(d.repository, d.claimRepository),
    ),
    wishlistUseCase(
        GetWishUseCase,
        (d) => new GetWishUseCase(d.preconditions, d.claimRepository),
    ),
    wishlistUseCase(
        CreateWishUseCase,
        (d) =>
            new CreateWishUseCase(
                d.repository,
                d.labelPreconditions,
                d.clock,
                d.publishing,
            ),
    ),
    wishlistUseCase(
        EditWishUseCase,
        (d) =>
            new EditWishUseCase(
                d.repository,
                d.preconditions,
                d.labelPreconditions,
                d.clock,
                d.publishing,
            ),
    ),
    statusChange(SetWishAsideUseCase),
    statusChange(RestoreWishUseCase),
    wishlistUseCase(
        DeleteWishUseCase,
        (d) =>
            new DeleteWishUseCase(
                d.repository,
                d.preconditions,
                d.claimRepository,
                d.unitOfWork,
                d.photoFiles,
                d.clock,
                d.publishing,
            ),
    ),
    ...CLAIM_USE_CASES,
    ...LABEL_USE_CASES,
    ...PHOTO_USE_CASES,
    ...GIFT_IDEA_USE_CASES,
];

// Decision 0006: the guard service reading pairing is a provider, injected where the couple of a request is needed.
const wishlistCoupleGuardService = {
    provide: WishlistCoupleGuardService,
    inject: [PairedCoupleProvider],
    useFactory: (provider: PairedCoupleProvider) =>
        new WishlistCoupleGuardService(provider),
};

@Module({
    imports: [WishlistSecondaryModule],
    providers: [...useCases, wishlistCoupleGuardService],
    exports: [
        WishlistSecondaryModule,
        ...useCases.map(({ provide }) => provide),
        WishlistCoupleGuardService,
    ],
})
export class WishlistServiceModule {}
