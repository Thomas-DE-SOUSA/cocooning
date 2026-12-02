'use server';

import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { Result } from '@cocooning/shared-kernel/utils';
import { actOnWish } from '../services/wish-commands.service';
import { wishlistModule } from '../services/wishlist-module.factory';

// R7: « Je ne m'en occupe plus ».
export async function wishlistWishUnclaimAction(
    wishId: string,
): Promise<Result<null, ApiError>> {
    const { unclaimWish } = wishlistModule();
    return actOnWish(wishId, (id) => unclaimWish.execute(id));
}
