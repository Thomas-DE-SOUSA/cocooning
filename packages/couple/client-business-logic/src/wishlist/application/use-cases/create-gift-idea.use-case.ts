import type { GiftIdeaResponse } from '@cocooning/couple-contract/wishlist';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { GiftIdeaForm } from '../schemas/gift-idea-form.zod';
import type { GiftIdeasGateway } from '../../domain/ports/gift-ideas.gateway';
import { toGiftIdeaDetailsRequest } from '../mappers/gift-idea-request.mapper';

// R13, R14: a new idea of mine, its card whole.
export class CreateGiftIdeaUseCase {
    constructor(private readonly giftIdeasGateway: GiftIdeasGateway) {}

    execute(form: GiftIdeaForm): Promise<Result<GiftIdeaResponse, ApiError>> {
        return this.giftIdeasGateway.create(toGiftIdeaDetailsRequest(form));
    }
}
