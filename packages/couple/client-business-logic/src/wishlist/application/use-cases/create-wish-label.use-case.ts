import type { WishLabelResponse } from '@cocooning/couple-contract/wishlist';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { WishLabelForm } from '../schemas/wish-label-form.zod';
import type { WishLabelsGateway } from '../../domain/ports/wish-labels.gateway';

// R6: either partner adds a label; past WISH_LABEL_MAX_COUNT, CONFLICT (WISH_LABEL_LIMIT_REACHED).
export class CreateWishLabelUseCase {
    constructor(private readonly wishLabelsGateway: WishLabelsGateway) {}

    execute(form: WishLabelForm): Promise<Result<WishLabelResponse, ApiError>> {
        return this.wishLabelsGateway.create(form);
    }
}
