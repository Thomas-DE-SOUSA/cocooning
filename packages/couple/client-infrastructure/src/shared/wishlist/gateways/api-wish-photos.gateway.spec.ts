import { FakeFetch } from '@cocooning/client-infrastructure/testing';
import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import {
    A_WISH,
    A_WISH_LINK_PREVIEW,
    A_WISH_PHOTO_FILE,
    A_WISH_PHOTO_UPLOAD,
} from '@cocooning/couple-client-business-logic/testing';
import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { fail, ok } from '@cocooning/shared-kernel/utils';
import {
    API,
    JSON_BODY,
    SESSION_COOKIE,
    aWishlistGateway,
    anApiRefusal,
    sentPhotoOf,
} from './__tests__/wishlist-gateway-test.context';
import { ApiWishPhotosGateway } from './api-wish-photos.gateway';

const WISH_ID = A_WISH.wishId;
const PHOTO_URL = `${API}/wishes/${WISH_ID}/photo`;
const LINK = 'https://shop.example/pull';
const IMAGE = 'https://shop.example/pull.jpg';
const aGateway = () => aWishlistGateway(ApiWishPhotosGateway);

describe('Feature: the PWA reaches the photo of a wish and « Remplir » (R2, R3)', () => {
    let fakeFetch: FakeFetch;

    beforeEach(() => {
        fakeFetch = new FakeFetch();
        fakeFetch.install();
    });
    afterEach(() => fakeFetch.restore());

    it('sends the photo of the phone as multipart in the photo field', async () => {
        fakeFetch.givenResponse(200, JSON.stringify(A_WISH));
        await expect(
            aGateway().upload(WISH_ID, A_WISH_PHOTO_UPLOAD),
        ).resolves.toEqual(ok(A_WISH));
        const [call] = fakeFetch.calls;
        expect(call).toMatchObject({ url: PHOTO_URL, method: 'PUT' });
        await expect(sentPhotoOf(call)).resolves.toEqual({
            fileName: A_WISH_PHOTO_UPLOAD.fileName,
            contentType: A_WISH_PHOTO_UPLOAD.contentType,
            bytes: A_WISH_PHOTO_UPLOAD.bytes,
        });
    });

    it('keeps the image found, then removes the photo from a 204', async () => {
        fakeFetch.givenResponse(200, JSON.stringify(A_WISH));
        await aGateway().setFromLink(WISH_ID, { imageUrl: ` ${IMAGE} ` });
        fakeFetch.givenResponse(204, '');
        await expect(aGateway().remove(WISH_ID)).resolves.toEqual(ok(null));
        expect(fakeFetch.calls).toEqual([
            {
                url: `${PHOTO_URL}/from-link`,
                method: 'PUT',
                headers: { ...JSON_BODY, ...SESSION_COOKIE },
                body: JSON.stringify({ imageUrl: IMAGE }),
            },
            expect.objectContaining({ url: PHOTO_URL, method: 'DELETE' }),
        ]);
    });

    it('reads the bytes of the photo with their format', async () => {
        fakeFetch.givenBytesResponse(
            200,
            A_WISH_PHOTO_FILE.bytes,
            A_WISH_PHOTO_FILE.contentType,
        );
        await expect(aGateway().getFile(WISH_ID)).resolves.toEqual(
            ok(A_WISH_PHOTO_FILE),
        );
        expect(fakeFetch.calls[0]).toMatchObject({
            url: PHOTO_URL,
            method: 'GET',
        });
    });

    it('refuses bytes in a format a photo never has', async () => {
        fakeFetch.givenBytesResponse(200, A_WISH_PHOTO_FILE.bytes, 'image/gif');
        const result = await aGateway().getFile(WISH_ID);
        expect(result.success === false && result.error.code).toBe(
            ApiErrorCodeEnum.INVALID_RESPONSE,
        );
    });

    it('returns a wish without photo with its backend code', async () => {
        const code = WishlistExceptionCodeEnum.WISH_PHOTO_NOT_FOUND;
        fakeFetch.givenResponse(404, anApiRefusal(404, code));
        await expect(aGateway().getFile(WISH_ID)).resolves.toEqual(
            fail({
                code: ApiErrorCodeEnum.NOT_FOUND,
                message: 'Refused',
                backendCode: code,
            }),
        );
    });

    it('previews a link and reads what the page gives', async () => {
        fakeFetch.givenResponse(200, JSON.stringify(A_WISH_LINK_PREVIEW));
        await expect(aGateway().previewLink({ url: LINK })).resolves.toEqual(
            ok(A_WISH_LINK_PREVIEW),
        );
        expect(fakeFetch.calls[0]).toMatchObject({
            url: `${API}/wish-link-previews`,
            method: 'POST',
            body: JSON.stringify({ url: LINK }),
        });
    });

    it.each([
        [
            'a link that is not http(s)',
            () => aGateway().previewLink({ url: 'ftp://shop.example' }),
        ],
        [
            'an image that is no address',
            () => aGateway().setFromLink(WISH_ID, { imageUrl: 'pull' }),
        ],
    ])('refuses %s without calling the API', async (_label, send) => {
        const result = await send();
        expect(result.success === false && result.error.code).toBe(
            ApiErrorCodeEnum.VALIDATION_ERROR,
        );
        expect(fakeFetch.calls).toEqual([]);
    });
});
