import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { GiftIdeasGateway } from '../../domain/ports/gift-ideas.gateway';

// R15: « Je ne vais plus l'offrir » makes it an idea again and clears « Acheté ».
export class UnplanGiftIdeaUseCase {
    constructor(private readonly giftIdeasGateway: GiftIdeasGateway) {}

    execute(giftIdeaId: string): Promise<Result<null, ApiError>> {
        return this.giftIdeasGateway.unplan(giftIdeaId);
    }
}
