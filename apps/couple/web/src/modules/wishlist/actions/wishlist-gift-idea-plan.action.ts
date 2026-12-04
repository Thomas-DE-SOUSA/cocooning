'use server';

import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { Result } from '@cocooning/shared-kernel/utils';
import { actOnGiftIdea } from '../services/gift-idea-commands.service';
import { wishlistModule } from '../services/wishlist-module.factory';

// R15: « Je vais l'offrir », the idea goes into « À offrir ».
export async function wishlistGiftIdeaPlanAction(
    giftIdeaId: string,
): Promise<Result<null, ApiError>> {
    const { planGiftIdea } = wishlistModule();
    return actOnGiftIdea(giftIdeaId, (id) => planGiftIdea.execute(id));
}
