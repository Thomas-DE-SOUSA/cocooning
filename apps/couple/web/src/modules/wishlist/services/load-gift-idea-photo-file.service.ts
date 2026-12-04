import 'server-only';
import type { PhotoFileAnswer } from '@/shared/application/photo-file/photo-file-answer';
import { readGiftIdeaPhotoFile } from './gift-idea-photo-file.service';
import { wishlistModule } from './wishlist-module.factory';

// Read by the photo route handler with the session cookie of the request: the browser never calls the API.
export function loadGiftIdeaPhotoFile(
    giftIdeaIdInput: unknown,
): Promise<PhotoFileAnswer> {
    return readGiftIdeaPhotoFile(
        giftIdeaIdInput,
        wishlistModule().getGiftIdeaPhotoFile,
    );
}
