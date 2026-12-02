'use server';

import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import { WISH_PHOTO_FORM_FIELD } from '@cocooning/couple-contract/wishlist';
import type { Result } from '@cocooning/shared-kernel/utils';
import { uploadWishPhoto } from '../services/wish-photo-commands.service';
import { wishlistModule } from '../services/wishlist-module.factory';

// The photo arrives in a FormData, within serverActions.bodySizeLimit of next.config.ts.
export async function wishlistWishPhotoUploadAction(
    wishId: string,
    form: FormData,
): Promise<Result<null, ApiError>> {
    return uploadWishPhoto(
        wishId,
        form.get(WISH_PHOTO_FORM_FIELD),
        wishlistModule().setWishPhoto,
    );
}
