import type { WishListResponse } from '@cocooning/couple-contract/wishlist';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { WishesGateway } from '../../domain/ports/wishes.gateway';

// R1, R7: the wishes of my partner, each with claimedByMe, never who else claimed it.
export class ListPartnerWishesUseCase {
    constructor(private readonly wishesGateway: WishesGateway) {}

    execute(): Promise<Result<WishListResponse, ApiError>> {
        return this.wishesGateway.listPartner();
    }
}
