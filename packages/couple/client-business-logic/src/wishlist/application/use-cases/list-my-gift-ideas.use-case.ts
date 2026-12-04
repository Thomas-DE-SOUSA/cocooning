import type { GiftIdeaListResponse } from '@cocooning/couple-contract/wishlist';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { GiftIdeasGateway } from '../../domain/ports/gift-ideas.gateway';

// R13: « Mes idées », mine only; the ideas not planned first, then by desire level, the newest first.
export class ListMyGiftIdeasUseCase {
    constructor(private readonly giftIdeasGateway: GiftIdeasGateway) {}

    execute(): Promise<Result<GiftIdeaListResponse, ApiError>> {
        return this.giftIdeasGateway.listMine();
    }
}
