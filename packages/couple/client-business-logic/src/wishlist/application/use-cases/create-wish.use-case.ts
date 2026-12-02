import type { WishResponse } from '@cocooning/couple-contract/wishlist';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { WishForm } from '../schemas/wish-form.zod';
import type { WishesGateway } from '../../domain/ports/wishes.gateway';
import { toWishDetailsRequest } from '../mappers/wish-request.mapper';

// R1, R2: a new wish of mine, its details whole.
export class CreateWishUseCase {
    constructor(private readonly wishesGateway: WishesGateway) {}

    execute(form: WishForm): Promise<Result<WishResponse, ApiError>> {
        return this.wishesGateway.create(toWishDetailsRequest(form));
    }
}
