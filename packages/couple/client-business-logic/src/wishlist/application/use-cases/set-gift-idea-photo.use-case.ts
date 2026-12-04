import type { GiftIdeaResponse } from '@cocooning/couple-contract/wishlist';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { WishPhotoUpload } from '../../domain/models/wish-photo-upload';
import type { GiftIdeaPhotosGateway } from '../../domain/ports/gift-idea-photos.gateway';

// R14: the photo picked on the phone replaces the photo of the idea.
export class SetGiftIdeaPhotoUseCase {
    constructor(
        private readonly giftIdeaPhotosGateway: GiftIdeaPhotosGateway,
    ) {}

    execute(
        giftIdeaId: string,
        photo: WishPhotoUpload,
    ): Promise<Result<GiftIdeaResponse, ApiError>> {
        return this.giftIdeaPhotosGateway.upload(giftIdeaId, photo);
    }
}
