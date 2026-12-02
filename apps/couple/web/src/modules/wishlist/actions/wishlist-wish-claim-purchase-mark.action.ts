'use server';

import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { Result } from '@cocooning/shared-kernel/utils';
import { markWishClaimPurchased } from '../services/wish-commands.service';
import { wishlistModule } from '../services/wishlist-module.factory';

// R8: « Acheté », ticked or cleared; the author never sees it.
export async function wishlistWishClaimPurchaseMarkAction(
    wishId: string,
    purchased: boolean,
): Promise<Result<null, ApiError>> {
    const { markWishClaimPurchased: markPurchased } = wishlistModule();
    return markWishClaimPurchased(wishId, purchased, (id, value) =>
        markPurchased.execute(id, value),
    );
}
