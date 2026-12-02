import type { WishResponse } from '@cocooning/couple-contract/wishlist';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { WishPhotosGateway } from '../../domain/ports/wish-photos.gateway';

// R3: the image « Remplir » found, kept once the wish is saved; refused, the wish stays without photo.
export class SetWishPhotoFromLinkUseCase {
    constructor(private readonly wishPhotosGateway: WishPhotosGateway) {}

    execute(
        wishId: string,
        imageUrl: string,
    ): Promise<Result<WishResponse, ApiError>> {
        return this.wishPhotosGateway.setFromLink(wishId, { imageUrl });
    }
}
