import {
    type InstantPhotoContentType,
    detectInstantPhotoContentType,
} from '@cocooning/couple-shared-kernel/enums';
import type { OutingPhotoFile } from '../../domain/services/outing-photo-file.service';

export type OutingPhotoFileView = {
    readonly content: Uint8Array;
    readonly contentType: InstantPhotoContentType;
};

// Platform decision 0024: the stored bytes may have been shrunk to JPEG, so their own signature gives the type; a photo
// sharp could not read was kept as sent, and keeps the type detected when it was stored.
export const toOutingPhotoFileView = ({
    photo,
    file,
}: OutingPhotoFile): OutingPhotoFileView => ({
    content: file.content,
    contentType:
        detectInstantPhotoContentType(file.content) ?? photo.contentType,
});
