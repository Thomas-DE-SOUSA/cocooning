'use server';

import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { WishFormInput } from '@cocooning/couple-client-business-logic/wishlist';
import type { Result } from '@cocooning/shared-kernel/utils';
import { getServerTranslation } from '@/i18n/server';
import { WISHLIST_NAMESPACE } from '../data/wishlist-i18n-namespace';
import { createWish } from '../services/wish-sheet-commands.service';
import { wishlistModule } from '../services/wishlist-module.factory';
import type { CreatedWish } from '../view-models/wish-sheet.view-model';

// R1, R2: a new wish of mine; its id comes back for its photo (R3).
export async function wishlistWishCreateAction(
    input: WishFormInput,
): Promise<Result<CreatedWish, ApiError>> {
    return createWish(input, {
        t: await getServerTranslation(WISHLIST_NAMESPACE),
        createWish: wishlistModule().createWish,
    });
}
