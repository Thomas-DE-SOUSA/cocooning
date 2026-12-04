'use server';

import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { Result } from '@cocooning/shared-kernel/utils';
import { actOnGiftIdea } from '../services/gift-idea-commands.service';
import { wishlistModule } from '../services/wishlist-module.factory';

// R16: my idea goes, with its photo.
export async function wishlistGiftIdeaDeleteAction(
    giftIdeaId: string,
): Promise<Result<null, ApiError>> {
    const { deleteGiftIdea } = wishlistModule();
    return actOnGiftIdea(giftIdeaId, (id) => deleteGiftIdea.execute(id));
}
