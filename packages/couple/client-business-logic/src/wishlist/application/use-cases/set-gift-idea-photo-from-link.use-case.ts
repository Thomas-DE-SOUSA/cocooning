import type { GiftIdeaResponse } from '@cocooning/couple-contract/wishlist';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { GiftIdeaPhotosGateway } from '../../domain/ports/gift-idea-photos.gateway';

// R14: the image « Remplir » found, kept once the idea is saved; refused, the idea stays without photo.
export class SetGiftIdeaPhotoFromLinkUseCase {
    constructor(
        private readonly giftIdeaPhotosGateway: GiftIdeaPhotosGateway,
    ) {}

    execute(
        giftIdeaId: string,
        imageUrl: string,
    ): Promise<Result<GiftIdeaResponse, ApiError>> {
        return this.giftIdeaPhotosGateway.setFromLink(giftIdeaId, { imageUrl });
    }
}
