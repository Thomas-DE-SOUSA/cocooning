import type { WishResponse } from '@cocooning/couple-contract/wishlist';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { WishesGateway } from '../../domain/ports/wishes.gateway';

// R9: the author keeps her wish to buy it herself; a wish already set aside is CONFLICT (WISH_STATUS_INVALID).
export class SetWishAsideUseCase {
    constructor(private readonly wishesGateway: WishesGateway) {}

    execute(wishId: string): Promise<Result<WishResponse, ApiError>> {
        return this.wishesGateway.setAside(wishId);
    }
}
