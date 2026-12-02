'use server';

import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { Result } from '@cocooning/shared-kernel/utils';
import { actOnWish } from '../services/wish-commands.service';
import { wishlistModule } from '../services/wishlist-module.factory';

// R2: the wish keeps no photo.
export async function wishlistWishPhotoRemoveAction(
    wishId: string,
): Promise<Result<null, ApiError>> {
    const { removeWishPhoto } = wishlistModule();
    return actOnWish(wishId, (id) => removeWishPhoto.execute(id));
}
