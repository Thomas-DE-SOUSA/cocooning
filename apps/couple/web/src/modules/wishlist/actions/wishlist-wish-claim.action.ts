'use server';

import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { Result } from '@cocooning/shared-kernel/utils';
import { actOnWish } from '../services/wish-commands.service';
import { wishlistModule } from '../services/wishlist-module.factory';

// R7: « Je m'en occupe », kept secret from the author.
export async function wishlistWishClaimAction(
    wishId: string,
): Promise<Result<null, ApiError>> {
    const { claimWish } = wishlistModule();
    return actOnWish(wishId, (id) => claimWish.execute(id));
}
