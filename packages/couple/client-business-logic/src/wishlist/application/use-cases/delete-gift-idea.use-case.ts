import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { GiftIdeasGateway } from '../../domain/ports/gift-ideas.gateway';

// R16: the author deletes her idea, planned or not.
export class DeleteGiftIdeaUseCase {
    constructor(private readonly giftIdeasGateway: GiftIdeasGateway) {}

    execute(giftIdeaId: string): Promise<Result<null, ApiError>> {
        return this.giftIdeasGateway.delete(giftIdeaId);
    }
}
