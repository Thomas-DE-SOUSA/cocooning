import type { WishLabelResponse } from '@cocooning/couple-contract/wishlist';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { WishLabelForm } from '../schemas/wish-label-form.zod';
import type { WishLabelsGateway } from '../../domain/ports/wish-labels.gateway';

// R6: either partner renames and recolours a label in one edit; an unknown one is NOT_FOUND (WISH_LABEL_NOT_FOUND).
export class EditWishLabelUseCase {
    constructor(private readonly wishLabelsGateway: WishLabelsGateway) {}

    execute(
        wishLabelId: string,
        form: WishLabelForm,
    ): Promise<Result<WishLabelResponse, ApiError>> {
        return this.wishLabelsGateway.edit(wishLabelId, form);
    }
}
