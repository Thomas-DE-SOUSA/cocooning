import type { GiftIdeaResponse } from '@cocooning/couple-contract/wishlist';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { GiftIdeasGateway } from '../../domain/ports/gift-ideas.gateway';

// R13: one idea of mine; the partner's is NOT_FOUND (GIFT_IDEA_NOT_FOUND), like an unknown one.
export class GetGiftIdeaUseCase {
    constructor(private readonly giftIdeasGateway: GiftIdeasGateway) {}

    execute(giftIdeaId: string): Promise<Result<GiftIdeaResponse, ApiError>> {
        return this.giftIdeasGateway.get(giftIdeaId);
    }
}
