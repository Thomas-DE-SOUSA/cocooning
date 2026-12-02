import type { WishResponse } from '@cocooning/couple-contract/wishlist';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { WishesGateway } from '../../domain/ports/wishes.gateway';

// R11: the wish set aside is available again, without being created anew.
export class RestoreWishUseCase {
    constructor(private readonly wishesGateway: WishesGateway) {}

    execute(wishId: string): Promise<Result<WishResponse, ApiError>> {
        return this.wishesGateway.restore(wishId);
    }
}
