import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { WishPhotoFile } from '../../domain/models/wish-photo-file';
import type { WishPhotosGateway } from '../../domain/ports/wish-photos.gateway';

// R2: the bytes of the photo of a wish, for both partners.
export class GetWishPhotoFileUseCase {
    constructor(private readonly wishPhotosGateway: WishPhotosGateway) {}

    execute(wishId: string): Promise<Result<WishPhotoFile, ApiError>> {
        return this.wishPhotosGateway.getFile(wishId);
    }
}
