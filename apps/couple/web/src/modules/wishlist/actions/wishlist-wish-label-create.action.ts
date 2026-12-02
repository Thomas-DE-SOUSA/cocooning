'use server';

import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { WishLabelFormInput } from '@cocooning/couple-client-business-logic/wishlist';
import type { Result } from '@cocooning/shared-kernel/utils';
import { getServerTranslation } from '@/i18n/server';
import { WISHLIST_NAMESPACE } from '../data/wishlist-i18n-namespace';
import { createWishLabel } from '../services/wish-label-commands.service';
import { wishlistModule } from '../services/wishlist-module.factory';
import type { WishLabelItem } from '../view-models/wish-label.view-model';

// R6: the new label comes back, so that the wish sheet picks it at once.
export async function wishlistWishLabelCreateAction(
    input: WishLabelFormInput,
): Promise<Result<WishLabelItem, ApiError>> {
    return createWishLabel(input, {
        t: await getServerTranslation(WISHLIST_NAMESPACE),
        createWishLabel: wishlistModule().createWishLabel,
    });
}
