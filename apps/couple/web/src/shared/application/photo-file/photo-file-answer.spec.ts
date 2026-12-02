/**
 * @jest-environment node
 */
import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import { fail, ok } from '@cocooning/shared-kernel/utils';
import {
    COUPLE_PHOTO_CACHE_CONTROL,
    PHOTO_NOT_FOUND,
    toPhotoFileAnswer,
    toPhotoFileResponse,
} from './photo-file-answer';

const A_FILE = {
    bytes: new Uint8Array([0xff, 0xd8, 0xff, 0xe0]),
    contentType: 'image/jpeg',
};

const aRefusal = (code: ApiError['code']): ApiError => ({
    code,
    message: 'Refused',
    backendCode: null,
});

describe('Feature: the answer of a photo route handler (decision 0036)', () => {
    it('gives the bytes with their format', () => {
        expect(toPhotoFileAnswer(ok(A_FILE))).toEqual({
            found: true,
            ...A_FILE,
        });
    });

    it.each([
        ['a missing photo', ApiErrorCodeEnum.NOT_FOUND, 404],
        ['a refused session', ApiErrorCodeEnum.UNAUTHORIZED, 401],
        ['an API out of reach', ApiErrorCodeEnum.NETWORK_ERROR, 404],
    ])('answers %s with %i', (_label, code, status) => {
        expect(toPhotoFileAnswer(fail(aRefusal(code)))).toEqual({
            found: false,
            status,
        });
    });

    it('serves the bytes without any cache', async () => {
        const response = toPhotoFileResponse({ found: true, ...A_FILE });

        expect(response.headers.get('Content-Type')).toBe('image/jpeg');
        expect(response.headers.get('Cache-Control')).toBe(
            COUPLE_PHOTO_CACHE_CONTROL,
        );
        expect(new Uint8Array(await response.arrayBuffer())).toEqual(
            A_FILE.bytes,
        );
    });

    it('answers a refusal without a body nor a cache', () => {
        const response = toPhotoFileResponse(PHOTO_NOT_FOUND);

        expect(response.status).toBe(404);
        expect(response.headers.get('Cache-Control')).toBe(
            COUPLE_PHOTO_CACHE_CONTROL,
        );
    });
});
