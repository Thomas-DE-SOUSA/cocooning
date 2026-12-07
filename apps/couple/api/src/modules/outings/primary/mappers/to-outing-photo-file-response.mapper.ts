import { StreamableFile } from '@nestjs/common';
import type { OutingPhotoFileView } from '@cocooning/couple-server-business-logic/outings';

// The bytes of the photo with the content type detected when it was stored; the storage key never leaves the API.
export const toOutingPhotoFileResponse = (
    view: OutingPhotoFileView,
): StreamableFile =>
    new StreamableFile(view.content, {
        type: view.contentType,
        length: view.content.length,
    });
