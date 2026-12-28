import {
    type InstantPhotoContentType,
    detectInstantPhotoContentType,
} from '@cocooning/couple-shared-kernel/enums';
import type { StoredFile } from '@cocooning/shared-kernel/ports';
import type { InstantPhoto } from '../../domain/models/instant-photo.aggregate';

export type InstantPhotoFileView = {
    readonly content: Uint8Array;
    readonly contentType: InstantPhotoContentType;
};

// Platform decision 0024: the stored bytes may have been shrunk to JPEG, so their own signature gives the type; a photo
// sharp could not read was kept as sent, and keeps the type detected when it was stored.
export const toInstantPhotoFileView = (
    instantPhoto: InstantPhoto,
    file: StoredFile,
): InstantPhotoFileView => ({
    content: file.content,
    contentType:
        detectInstantPhotoContentType(file.content) ?? instantPhoto.contentType,
});
