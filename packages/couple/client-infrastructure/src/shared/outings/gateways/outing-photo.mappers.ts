import type {
    HttpBytesResponse,
    HttpRequestConfig,
} from '@cocooning/client-infrastructure/shared/http';
import type {
    OutingPhotoFile,
    OutingPhotoUpload,
} from '@cocooning/couple-client-business-logic/outings';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import { OUTING_PHOTO_FORM_FIELD } from '@cocooning/couple-contract/outings';
import {
    type InstantPhotoContentType,
    InstantPhotoContentTypeEnum,
} from '@cocooning/couple-shared-kernel/enums';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';

const PHOTO_FORMATS: readonly string[] = Object.values(
    InstantPhotoContentTypeEnum,
);

const isPhotoFormat = (value: string): value is InstantPhotoContentType =>
    PHOTO_FORMATS.includes(value);

// The photo goes as multipart/form-data in the field the API reads; the declared type is only a hint, the API reads
// the bytes.
export function toOutingPhotoFormData(photo: OutingPhotoUpload): FormData {
    const form = new FormData();
    form.append(
        OUTING_PHOTO_FORM_FIELD,
        new Blob([photo.bytes], { type: photo.contentType }),
        photo.fileName,
    );
    return form;
}

// Decision 0069: the photo of a date or of a memory has the formats of an instant photo, the one the API detected.
export function toOutingPhotoFile(
    result: Result<HttpBytesResponse, ApiError>,
    config: HttpRequestConfig<ApiError>,
): Result<OutingPhotoFile, ApiError> {
    if (!result.success) return result;
    const { bytes, contentType } = result.value;
    if (!isPhotoFormat(contentType)) {
        return fail(
            config.createInvalidResponseError(
                'Outing photo file has an unknown content type',
            ),
        );
    }
    return ok({ bytes, contentType });
}
