'use server';

import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { WishFormInput } from '@cocooning/couple-client-business-logic/wishlist';
import type { Result } from '@cocooning/shared-kernel/utils';
import { getServerTranslation } from '@/i18n/server';
import { WISHLIST_NAMESPACE } from '../data/wishlist-i18n-namespace';
import { editWish } from '../services/wish-sheet-commands.service';
import { wishlistModule } from '../services/wishlist-module.factory';

// R5: my wish, every detail sent again.
export async function wishlistWishEditAction(
    wishId: string,
    input: WishFormInput,
): Promise<Result<null, ApiError>> {
    return editWish(wishId, input, {
        t: await getServerTranslation(WISHLIST_NAMESPACE),
        editWish: wishlistModule().editWish,
    });
}
