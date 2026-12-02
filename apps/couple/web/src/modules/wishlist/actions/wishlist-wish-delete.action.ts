'use server';

import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { Result } from '@cocooning/shared-kernel/utils';
import { actOnWish } from '../services/wish-commands.service';
import { wishlistModule } from '../services/wishlist-module.factory';

// R12: the wish goes, its photo and its claim with it.
export async function wishlistWishDeleteAction(
    wishId: string,
): Promise<Result<null, ApiError>> {
    const { deleteWish } = wishlistModule();
    return actOnWish(wishId, (id) => deleteWish.execute(id));
}
