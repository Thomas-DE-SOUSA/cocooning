'use server';

import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { Result } from '@cocooning/shared-kernel/utils';
import { setGiftIdeaPhotoFromLink } from '../services/gift-idea-photo-commands.service';
import { wishlistModule } from '../services/wishlist-module.factory';

// R14: the API downloads the image « Remplir » found and keeps it as the photo of my idea.
export async function wishlistGiftIdeaPhotoFromLinkAction(
    giftIdeaId: string,
    imageUrl: string,
): Promise<Result<null, ApiError>> {
    return setGiftIdeaPhotoFromLink(
        giftIdeaId,
        imageUrl,
        wishlistModule().setGiftIdeaPhotoFromLink,
    );
}
