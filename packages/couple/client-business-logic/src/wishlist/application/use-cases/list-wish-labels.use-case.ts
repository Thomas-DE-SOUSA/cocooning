import type { WishLabelListResponse } from '@cocooning/couple-contract/wishlist';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { WishLabelsGateway } from '../../domain/ports/wish-labels.gateway';

// R6: the wish labels of the couple, in creation order.
export class ListWishLabelsUseCase {
    constructor(private readonly wishLabelsGateway: WishLabelsGateway) {}

    execute(): Promise<Result<WishLabelListResponse, ApiError>> {
        return this.wishLabelsGateway.list();
    }
}
