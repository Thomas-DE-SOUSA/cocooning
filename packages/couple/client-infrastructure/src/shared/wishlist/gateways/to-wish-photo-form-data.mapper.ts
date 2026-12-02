import type { WishPhotoUpload } from '@cocooning/couple-client-business-logic/wishlist';
import { WISH_PHOTO_FORM_FIELD } from '@cocooning/couple-contract/wishlist';

// R2: the photo goes as multipart/form-data in the field the API reads; the declared type is only a hint, the API reads the bytes.
export function toWishPhotoFormData(photo: WishPhotoUpload): FormData {
    const form = new FormData();
    form.append(
        WISH_PHOTO_FORM_FIELD,
        new Blob([photo.bytes], { type: photo.contentType }),
        photo.fileName,
    );
    return form;
}
