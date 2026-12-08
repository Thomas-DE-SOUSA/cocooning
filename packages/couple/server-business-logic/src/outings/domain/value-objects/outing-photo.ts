import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import type { InstantPhotoContentType } from '@cocooning/couple-shared-kernel/enums';
import { OutingsException } from '../exceptions/outings.exception';
import { OutingPhotoId } from './outing-photo-id.vo';

// The photo of a date or of a memory, the formats of an instant photo (decision 0069); its bytes live in the storage.
export type OutingPhoto = {
    readonly photoId: string;
    readonly contentType: InstantPhotoContentType;
};

// The file to store before the row is saved, and the one it replaced, to delete after.
export type OutingPhotoReplacement = {
    readonly key: string;
    readonly previousKey: string | null;
};

// A new photo under a new id: the new file never overwrites the one the row still names.
export const newOutingPhoto = (
    contentType: InstantPhotoContentType,
): OutingPhoto => ({
    photoId: OutingPhotoId.generate().getValue(),
    contentType,
});

// Decision 0027: the key starts with the coupleId; it never leaves the API.
export const outingPhotoFileKey = (
    coupleId: string,
    photo: OutingPhoto,
): string => `${coupleId}/outing-photos/${photo.photoId}`;

export const outingPhotoReplacement = (
    coupleId: string,
    photo: OutingPhoto,
    previous: OutingPhoto | null,
): OutingPhotoReplacement => ({
    key: outingPhotoFileKey(coupleId, photo),
    previousKey:
        previous === null ? null : outingPhotoFileKey(coupleId, previous),
});

export const outingPhotoFileKeys = (
    coupleId: string,
    photos: ReadonlyArray<OutingPhoto | null>,
): ReadonlyArray<string> =>
    photos.flatMap((photo) =>
        photo === null ? [] : [outingPhotoFileKey(coupleId, photo)],
    );

// Reading or removing the photo of a date or a memory without one answers not found.
export const existingOutingPhoto = (photo: OutingPhoto | null): OutingPhoto => {
    if (photo !== null) return photo;
    throw new OutingsException({
        code: OutingsExceptionCodeEnum.OUTING_PHOTO_NOT_FOUND,
        message: 'No photo',
    });
};
