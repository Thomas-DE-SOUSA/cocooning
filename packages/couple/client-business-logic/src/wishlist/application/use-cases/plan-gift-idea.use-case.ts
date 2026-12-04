import type { GiftIdeaResponse } from '@cocooning/couple-contract/wishlist';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { GiftIdeasGateway } from '../../domain/ports/gift-ideas.gateway';

// R15: « Je vais l'offrir » puts the idea in « À offrir »; already planned, CONFLICT (GIFT_IDEA_STATUS_INVALID).
export class PlanGiftIdeaUseCase {
    constructor(private readonly giftIdeasGateway: GiftIdeasGateway) {}

    execute(giftIdeaId: string): Promise<Result<GiftIdeaResponse, ApiError>> {
        return this.giftIdeasGateway.plan(giftIdeaId);
    }
}
