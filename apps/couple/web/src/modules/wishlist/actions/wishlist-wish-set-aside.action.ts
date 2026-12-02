'use server';

import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { Result } from '@cocooning/shared-kernel/utils';
import { actOnWish } from '../services/wish-commands.service';
import { wishlistModule } from '../services/wishlist-module.factory';

// R9: the author sets the wish aside; the other sees it greyed.
export async function wishlistWishSetAsideAction(
    wishId: string,
): Promise<Result<null, ApiError>> {
    const { setWishAside } = wishlistModule();
    return actOnWish(wishId, (id) => setWishAside.execute(id));
}
