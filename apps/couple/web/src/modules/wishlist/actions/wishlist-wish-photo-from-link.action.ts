'use server';

import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { Result } from '@cocooning/shared-kernel/utils';
import { setWishPhotoFromLink } from '../services/wish-photo-commands.service';
import { wishlistModule } from '../services/wishlist-module.factory';

// R3: the API downloads the image « Remplir » found and keeps it as the photo.
export async function wishlistWishPhotoFromLinkAction(
    wishId: string,
    imageUrl: string,
): Promise<Result<null, ApiError>> {
    return setWishPhotoFromLink(
        wishId,
        imageUrl,
        wishlistModule().setWishPhotoFromLink,
    );
}
