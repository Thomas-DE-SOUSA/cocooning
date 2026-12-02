import type {
    HttpBytesResponse,
    HttpRequestConfig,
} from '@cocooning/client-infrastructure/shared/http';
import { isInstantPhotoContentType } from '@cocooning/couple-client-business-logic/messaging';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { WishPhotoFile } from '@cocooning/couple-client-business-logic/wishlist';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';

// R2, decision 0061: the photo of a wish has the formats of an instant photo, the one the API detected from the bytes.
export function toWishPhotoFile(
    result: Result<HttpBytesResponse, ApiError>,
    config: HttpRequestConfig<ApiError>,
): Result<WishPhotoFile, ApiError> {
    if (!result.success) return result;
    const { bytes, contentType } = result.value;
    if (!isInstantPhotoContentType(contentType)) {
        return fail(
            config.createInvalidResponseError(
                'Wish photo file has an unknown content type',
            ),
        );
    }
    return ok({ bytes, contentType });
}
