import type { GiftIdeaResponse } from '@cocooning/couple-contract/wishlist';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { GiftIdeaForm } from '../schemas/gift-idea-form.zod';
import type { GiftIdeasGateway } from '../../domain/ports/gift-ideas.gateway';
import { toGiftIdeaDetailsRequest } from '../mappers/gift-idea-request.mapper';

// R16: the author sends every detail again.
export class EditGiftIdeaUseCase {
    constructor(private readonly giftIdeasGateway: GiftIdeasGateway) {}

    execute(
        giftIdeaId: string,
        form: GiftIdeaForm,
    ): Promise<Result<GiftIdeaResponse, ApiError>> {
        return this.giftIdeasGateway.edit(
            giftIdeaId,
            toGiftIdeaDetailsRequest(form),
        );
    }
}
