import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import type { Result } from '@cocooning/shared-kernel/utils';

const HTTP_UNAUTHORIZED = 401;
const HTTP_NOT_FOUND = 404;

// No photo of the couple may stay in a cache, the browser's or the service worker's (decision 0036).
export const COUPLE_PHOTO_CACHE_CONTROL = 'private, no-store';

type PhotoFile = {
    readonly bytes: Uint8Array<ArrayBuffer>;
    readonly contentType: string;
};

export type PhotoFileAnswer =
    | ({ readonly found: true } & PhotoFile)
    | { readonly found: false; readonly status: number };

export const PHOTO_NOT_FOUND: PhotoFileAnswer = {
    found: false,
    status: HTTP_NOT_FOUND,
};

// Every refusal answers 404, so that nothing tells a missing photo from a hidden one; only a refused session answers 401.
export function toPhotoFileAnswer(
    file: Result<PhotoFile, ApiError>,
): PhotoFileAnswer {
    if (file.success) return { found: true, ...file.value };
    if (file.error.code === ApiErrorCodeEnum.UNAUTHORIZED) {
        return { found: false, status: HTTP_UNAUTHORIZED };
    }
    return PHOTO_NOT_FOUND;
}

// The body of a photo route handler (core-frontend.md rule 12).
export function toPhotoFileResponse(answer: PhotoFileAnswer): Response {
    if (!answer.found) {
        return new Response(null, {
            status: answer.status,
            headers: { 'Cache-Control': COUPLE_PHOTO_CACHE_CONTROL },
        });
    }
    return new Response(answer.bytes, {
        headers: {
            'Content-Type': answer.contentType,
            'Cache-Control': COUPLE_PHOTO_CACHE_CONTROL,
        },
    });
}
