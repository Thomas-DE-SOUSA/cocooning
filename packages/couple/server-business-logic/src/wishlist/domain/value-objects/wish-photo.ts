import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import type { InstantPhotoContentType } from '@cocooning/couple-shared-kernel/enums';
import { WishlistException } from '../exceptions/wishlist.exception';

// R2: the photo of a wish, the same formats as an instant photo (decision 0061); its bytes live in the file storage.
export type WishPhoto = {
    readonly photoId: string;
    readonly contentType: InstantPhotoContentType;
};

// Decision 0027: the key starts with the coupleId; it never leaves the API.
export const wishPhotoFileKey = (coupleId: string, photo: WishPhoto): string =>
    `${coupleId}/wish-photos/${photo.photoId}`;

// R2: reading or removing the photo of a wish without one answers not found.
export const existingWishPhoto = (photo: WishPhoto | null): WishPhoto => {
    if (photo !== null) return photo;
    throw new WishlistException({
        code: WishlistExceptionCodeEnum.WISH_PHOTO_NOT_FOUND,
        message: 'The wish has no photo',
    });
};
