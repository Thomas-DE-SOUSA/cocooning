import type { InstantPhotoContentType } from '@cocooning/couple-shared-kernel/enums';

// R2: the bytes of the photo of a wish, in one of the formats of an instant photo (decision 0061).
export type WishPhotoFile = {
    readonly bytes: Uint8Array<ArrayBuffer>;
    readonly contentType: InstantPhotoContentType;
};
