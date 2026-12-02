import 'server-only';
import type { PhotoFileAnswer } from '@/shared/application/photo-file/photo-file-answer';
import { readWishPhotoFile } from './wish-photo-file.service';
import { wishlistModule } from './wishlist-module.factory';

// Read by the photo route handler with the session cookie of the request: the browser never calls the API.
export function loadWishPhotoFile(
    wishIdInput: unknown,
): Promise<PhotoFileAnswer> {
    return readWishPhotoFile(wishIdInput, wishlistModule().getWishPhotoFile);
}
