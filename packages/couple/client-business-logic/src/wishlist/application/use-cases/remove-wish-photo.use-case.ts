import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { WishPhotosGateway } from '../../domain/ports/wish-photos.gateway';

// R2: the wish keeps no photo; without one, NOT_FOUND (WISH_PHOTO_NOT_FOUND).
export class RemoveWishPhotoUseCase {
    constructor(private readonly wishPhotosGateway: WishPhotosGateway) {}

    execute(wishId: string): Promise<Result<null, ApiError>> {
        return this.wishPhotosGateway.remove(wishId);
    }
}
