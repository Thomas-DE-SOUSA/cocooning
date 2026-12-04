import type { GiftIdeaResponse } from '@cocooning/couple-contract/wishlist';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { GiftIdeasGateway } from '../../domain/ports/gift-ideas.gateway';

// R15: the « Acheté » box of a planned idea, ticked or cleared.
export class MarkGiftIdeaPurchasedUseCase {
    constructor(private readonly giftIdeasGateway: GiftIdeasGateway) {}

    execute(
        giftIdeaId: string,
        purchased: boolean,
    ): Promise<Result<GiftIdeaResponse, ApiError>> {
        return this.giftIdeasGateway.markPurchased(giftIdeaId, { purchased });
    }
}
