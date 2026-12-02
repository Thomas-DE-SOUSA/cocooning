import type { WishResponse } from '@cocooning/couple-contract/wishlist';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { WishPhotoUpload } from '../../domain/models/wish-photo-upload';
import type { WishPhotosGateway } from '../../domain/ports/wish-photos.gateway';

// R2: the photo picked on the phone replaces the photo of the wish.
export class SetWishPhotoUseCase {
    constructor(private readonly wishPhotosGateway: WishPhotosGateway) {}

    execute(
        wishId: string,
        photo: WishPhotoUpload,
    ): Promise<Result<WishResponse, ApiError>> {
        return this.wishPhotosGateway.upload(wishId, photo);
    }
}
