import type { InstantPhotoContentType } from '@cocooning/couple-shared-kernel/enums';

// The bytes of the photo of a date or of a memory, in one of the formats of an instant photo (decision 0069).
export type OutingPhotoFile = {
    readonly bytes: Uint8Array<ArrayBuffer>;
    readonly contentType: InstantPhotoContentType;
};
