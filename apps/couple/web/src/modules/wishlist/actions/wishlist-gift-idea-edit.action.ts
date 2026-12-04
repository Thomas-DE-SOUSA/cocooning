'use server';

import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { GiftIdeaFormInput } from '@cocooning/couple-client-business-logic/wishlist';
import type { Result } from '@cocooning/shared-kernel/utils';
import { getServerTranslation } from '@/i18n/server';
import { WISHLIST_NAMESPACE } from '../data/wishlist-i18n-namespace';
import { editGiftIdea } from '../services/gift-idea-sheet-commands.service';
import { wishlistModule } from '../services/wishlist-module.factory';

// R16: my idea, every detail sent again.
export async function wishlistGiftIdeaEditAction(
    giftIdeaId: string,
    input: GiftIdeaFormInput,
): Promise<Result<null, ApiError>> {
    return editGiftIdea(giftIdeaId, input, {
        t: await getServerTranslation(WISHLIST_NAMESPACE),
        editGiftIdea: wishlistModule().editGiftIdea,
    });
}
