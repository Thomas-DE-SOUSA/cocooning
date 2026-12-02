import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { WishesGateway } from '../../domain/ports/wishes.gateway';

// R5, R12: the author deletes her wish; a claim on it goes with it.
export class DeleteWishUseCase {
    constructor(private readonly wishesGateway: WishesGateway) {}

    execute(wishId: string): Promise<Result<null, ApiError>> {
        return this.wishesGateway.delete(wishId);
    }
}
