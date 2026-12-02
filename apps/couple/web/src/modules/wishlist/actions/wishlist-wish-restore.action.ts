'use server';

import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { Result } from '@cocooning/shared-kernel/utils';
import { actOnWish } from '../services/wish-commands.service';
import { wishlistModule } from '../services/wishlist-module.factory';

// R11: the author puts it back among the wishes, without recreating it.
export async function wishlistWishRestoreAction(
    wishId: string,
): Promise<Result<null, ApiError>> {
    const { restoreWish } = wishlistModule();
    return actOnWish(wishId, (id) => restoreWish.execute(id));
}
