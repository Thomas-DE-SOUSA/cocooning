import type { WishClaimResponse } from '@cocooning/couple-contract/wishlist';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { WishClaimsGateway } from '../../domain/ports/wish-claims.gateway';

// R8: the « Acheté » box, ticked or cleared; the author never sees it.
export class MarkWishClaimPurchasedUseCase {
    constructor(private readonly wishClaimsGateway: WishClaimsGateway) {}

    execute(
        wishId: string,
        purchased: boolean,
    ): Promise<Result<WishClaimResponse, ApiError>> {
        return this.wishClaimsGateway.markPurchased(wishId, { purchased });
    }
}
