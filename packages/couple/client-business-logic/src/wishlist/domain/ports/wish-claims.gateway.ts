import type {
    MarkWishClaimPurchasedRequest,
    WishClaimListResponse,
    WishClaimResponse,
} from '@cocooning/couple-contract/wishlist';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';

// « Je m'en occupe » and « À offrir » (R7, R8): only the partner who claims ever reads a claim.
export abstract class WishClaimsGateway {
    abstract listMine(): Promise<Result<WishClaimListResponse, ApiError>>;
    abstract claim(
        wishId: string,
    ): Promise<Result<WishClaimResponse, ApiError>>;
    abstract unclaim(wishId: string): Promise<Result<null, ApiError>>;
    abstract markPurchased(
        wishId: string,
        request: MarkWishClaimPurchasedRequest,
    ): Promise<Result<WishClaimResponse, ApiError>>;
}
