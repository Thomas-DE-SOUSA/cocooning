import type { WishResponse } from '@cocooning/couple-contract/wishlist';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { WishesGateway } from '../../domain/ports/wishes.gateway';

// R1: one wish of the couple; another couple's is NOT_FOUND (WISH_NOT_FOUND).
export class GetWishUseCase {
    constructor(private readonly wishesGateway: WishesGateway) {}

    execute(wishId: string): Promise<Result<WishResponse, ApiError>> {
        return this.wishesGateway.get(wishId);
    }
}
