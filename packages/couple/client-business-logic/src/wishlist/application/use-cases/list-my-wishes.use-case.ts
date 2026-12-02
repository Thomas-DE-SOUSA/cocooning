import type { WishListResponse } from '@cocooning/couple-contract/wishlist';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { WishesGateway } from '../../domain/ports/wishes.gateway';

// R1, R4: my wishes, « Coup de cœur » first, then the newest.
export class ListMyWishesUseCase {
    constructor(private readonly wishesGateway: WishesGateway) {}

    execute(): Promise<Result<WishListResponse, ApiError>> {
        return this.wishesGateway.listMine();
    }
}
