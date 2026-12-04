'use server';

import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { Result } from '@cocooning/shared-kernel/utils';
import { actOnGiftIdea } from '../services/gift-idea-commands.service';
import { wishlistModule } from '../services/wishlist-module.factory';

// R14: my idea keeps no photo.
export async function wishlistGiftIdeaPhotoRemoveAction(
    giftIdeaId: string,
): Promise<Result<null, ApiError>> {
    const { removeGiftIdeaPhoto } = wishlistModule();
    return actOnGiftIdea(giftIdeaId, (id) => removeGiftIdeaPhoto.execute(id));
}
