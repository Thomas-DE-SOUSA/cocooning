import type { WishClaimResponse } from '@cocooning/couple-contract/wishlist';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { WishClaimsGateway } from '../../domain/ports/wish-claims.gateway';

// R7: « Je m'en occupe », secret for the author; my own wish is FORBIDDEN, a wish set aside or already claimed CONFLICT.
export class ClaimWishUseCase {
    constructor(private readonly wishClaimsGateway: WishClaimsGateway) {}

    execute(wishId: string): Promise<Result<WishClaimResponse, ApiError>> {
        return this.wishClaimsGateway.claim(wishId);
    }
}
