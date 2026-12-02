import {
    ClaimWishUseCase,
    ListMyWishClaimsUseCase,
    MarkWishClaimPurchasedUseCase,
    UnclaimWishUseCase,
} from '@cocooning/couple-server-business-logic/wishlist';
import { wishlistUseCase } from './wishlist-use-case.factory';

// « Je m'en occupe » and « À offrir » (R7, R8).
export const CLAIM_USE_CASES = [
    wishlistUseCase(
        ClaimWishUseCase,
        (d) =>
            new ClaimWishUseCase(
                d.claimRepository,
                d.preconditions,
                d.clock,
                d.publishing,
            ),
    ),
    wishlistUseCase(
        UnclaimWishUseCase,
        (d) =>
            new UnclaimWishUseCase(
                d.claimRepository,
                d.claimPreconditions,
                d.clock,
                d.publishing,
            ),
    ),
    wishlistUseCase(
        MarkWishClaimPurchasedUseCase,
        (d) =>
            new MarkWishClaimPurchasedUseCase(
                d.claimRepository,
                d.claimPreconditions,
                d.preconditions,
                d.clock,
                d.publishing,
            ),
    ),
    wishlistUseCase(
        ListMyWishClaimsUseCase,
        (d) => new ListMyWishClaimsUseCase(d.claimedWishes),
    ),
];
