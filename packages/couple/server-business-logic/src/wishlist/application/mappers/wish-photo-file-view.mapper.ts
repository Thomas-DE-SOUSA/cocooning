import type { InstantPhotoContentType } from '@cocooning/couple-shared-kernel/enums';
import type { WishPhotoFile } from '../../domain/services/wish-photo-file.service';

export type WishPhotoFileView = {
    readonly content: Uint8Array;
    readonly contentType: InstantPhotoContentType;
};

// The content type comes from the wish, detected from the bytes when the photo was stored (R2).
export const toWishPhotoFileView = ({
    photo,
    file,
}: WishPhotoFile): WishPhotoFileView => ({
    content: file.content,
    contentType: photo.contentType,
});
