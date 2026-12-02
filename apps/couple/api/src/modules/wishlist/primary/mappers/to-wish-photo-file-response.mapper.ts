import { StreamableFile } from '@nestjs/common';
import type { WishPhotoFileView } from '@cocooning/couple-server-business-logic/wishlist';

// The bytes of the photo with the content type detected when it was stored; the storage key never leaves the API.
export const toWishPhotoFileResponse = (
    view: WishPhotoFileView,
): StreamableFile =>
    new StreamableFile(view.content, {
        type: view.contentType,
        length: view.content.length,
    });
