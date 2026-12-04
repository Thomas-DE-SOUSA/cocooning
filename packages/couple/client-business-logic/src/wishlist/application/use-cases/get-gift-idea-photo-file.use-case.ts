import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { WishPhotoFile } from '../../domain/models/wish-photo-file';
import type { GiftIdeaPhotosGateway } from '../../domain/ports/gift-idea-photos.gateway';

// R13, R14: the bytes of the photo of my idea.
export class GetGiftIdeaPhotoFileUseCase {
    constructor(
        private readonly giftIdeaPhotosGateway: GiftIdeaPhotosGateway,
    ) {}

    execute(giftIdeaId: string): Promise<Result<WishPhotoFile, ApiError>> {
        return this.giftIdeaPhotosGateway.getFile(giftIdeaId);
    }
}
