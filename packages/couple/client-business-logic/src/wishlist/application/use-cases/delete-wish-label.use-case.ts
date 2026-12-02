import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { WishLabelsGateway } from '../../domain/ports/wish-labels.gateway';

// R6: either partner deletes a label; its wishes stay, without a label.
export class DeleteWishLabelUseCase {
    constructor(private readonly wishLabelsGateway: WishLabelsGateway) {}

    execute(wishLabelId: string): Promise<Result<null, ApiError>> {
        return this.wishLabelsGateway.delete(wishLabelId);
    }
}
