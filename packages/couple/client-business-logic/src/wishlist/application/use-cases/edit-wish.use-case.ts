import type { WishResponse } from '@cocooning/couple-contract/wishlist';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { WishForm } from '../schemas/wish-form.zod';
import type { WishesGateway } from '../../domain/ports/wishes.gateway';
import { toWishDetailsRequest } from '../mappers/wish-request.mapper';

// R5: the author sends every detail again; the partner's attempt is FORBIDDEN (WISH_RESERVED_TO_OWNER).
export class EditWishUseCase {
    constructor(private readonly wishesGateway: WishesGateway) {}

    execute(
        wishId: string,
        form: WishForm,
    ): Promise<Result<WishResponse, ApiError>> {
        return this.wishesGateway.edit(wishId, toWishDetailsRequest(form));
    }
}
