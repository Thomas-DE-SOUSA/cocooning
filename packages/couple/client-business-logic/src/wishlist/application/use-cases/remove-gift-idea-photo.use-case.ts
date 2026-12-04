import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { GiftIdeaPhotosGateway } from '../../domain/ports/gift-idea-photos.gateway';

// R14: the idea keeps no photo; without one, NOT_FOUND (GIFT_IDEA_PHOTO_NOT_FOUND).
export class RemoveGiftIdeaPhotoUseCase {
    constructor(
        private readonly giftIdeaPhotosGateway: GiftIdeaPhotosGateway,
    ) {}

    execute(giftIdeaId: string): Promise<Result<null, ApiError>> {
        return this.giftIdeaPhotosGateway.remove(giftIdeaId);
    }
}
