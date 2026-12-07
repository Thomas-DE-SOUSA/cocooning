import type { InstantPhotoContentType } from '@cocooning/couple-shared-kernel/enums';
import type { OutingPhotoFile } from '../../domain/services/outing-photo-file.service';

export type OutingPhotoFileView = {
    readonly content: Uint8Array;
    readonly contentType: InstantPhotoContentType;
};

// The content type comes from the row, detected from the bytes when the photo was stored.
export const toOutingPhotoFileView = ({
    photo,
    file,
}: OutingPhotoFile): OutingPhotoFileView => ({
    content: file.content,
    contentType: photo.contentType,
});
