'use server';

import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { Result } from '@cocooning/shared-kernel/utils';
import { actOnGiftIdea } from '../services/gift-idea-commands.service';
import { wishlistModule } from '../services/wishlist-module.factory';

// R15: « Je ne vais plus l'offrir », the idea goes back among my ideas, « Acheté » cleared.
export async function wishlistGiftIdeaUnplanAction(
    giftIdeaId: string,
): Promise<Result<null, ApiError>> {
    const { unplanGiftIdea } = wishlistModule();
    return actOnGiftIdea(giftIdeaId, (id) => unplanGiftIdea.execute(id));
}
