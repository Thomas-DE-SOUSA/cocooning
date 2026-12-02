import type { WishClaimListResponse } from '@cocooning/couple-contract/wishlist';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { WishClaimsGateway } from '../../domain/ports/wish-claims.gateway';

// R8: « À offrir », the wishes of my partner that I claimed.
export class ListMyWishClaimsUseCase {
    constructor(private readonly wishClaimsGateway: WishClaimsGateway) {}

    execute(): Promise<Result<WishClaimListResponse, ApiError>> {
        return this.wishClaimsGateway.listMine();
    }
}
