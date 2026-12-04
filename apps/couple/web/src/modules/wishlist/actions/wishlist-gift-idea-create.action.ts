'use server';

import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { GiftIdeaFormInput } from '@cocooning/couple-client-business-logic/wishlist';
import type { Result } from '@cocooning/shared-kernel/utils';
import { getServerTranslation } from '@/i18n/server';
import { WISHLIST_NAMESPACE } from '../data/wishlist-i18n-namespace';
import { createGiftIdea } from '../services/gift-idea-sheet-commands.service';
import { wishlistModule } from '../services/wishlist-module.factory';
import type { CreatedGiftIdea } from '../view-models/wish-sheet.view-model';

// R13, R14: a new idea of mine; its id comes back for its photo.
export async function wishlistGiftIdeaCreateAction(
    input: GiftIdeaFormInput,
): Promise<Result<CreatedGiftIdea, ApiError>> {
    return createGiftIdea(input, {
        t: await getServerTranslation(WISHLIST_NAMESPACE),
        createGiftIdea: wishlistModule().createGiftIdea,
    });
}
