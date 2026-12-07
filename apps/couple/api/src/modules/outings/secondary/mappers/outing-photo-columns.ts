import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import {
    OutingsException,
    type OutingPhoto,
} from '@cocooning/couple-server-business-logic/outings';
import { InstantPhotoContentTypeEnum } from '@cocooning/couple-shared-kernel/enums';
import { toEnumColumn } from './outings-columns';

type OutingPhotoColumns = {
    readonly photoId: string | null;
    readonly photoContentType: string | null;
};

const CORRUPTED = OutingsExceptionCodeEnum.OUTING_DATA_CORRUPTED;

// The two columns of a photo, of a date or of a memory, are set together or not at all (decision 0069); one without
// the other is corrupted data.
export const toOutingPhoto = ({
    photoId,
    photoContentType,
}: OutingPhotoColumns): OutingPhoto | null => {
    if (photoId === null && photoContentType === null) return null;
    if (photoId === null || photoContentType === null) {
        throw new OutingsException({
            code: CORRUPTED,
            message: 'Incomplete photo columns',
        });
    }
    return {
        photoId,
        contentType: toEnumColumn(
            photoContentType,
            InstantPhotoContentTypeEnum,
            'PhotoContentType',
            CORRUPTED,
        ),
    };
};

export const toOutingPhotoColumns = (
    photo: OutingPhoto | null,
): OutingPhotoColumns => ({
    photoId: photo === null ? null : photo.photoId,
    photoContentType: photo === null ? null : photo.contentType,
});
