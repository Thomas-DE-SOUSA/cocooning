import { FakeFetch } from '@cocooning/client-infrastructure/testing';
import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import {
    A_GIFT_IDEA,
    A_WISH_PHOTO_FILE,
    A_WISH_PHOTO_UPLOAD,
} from '@cocooning/couple-client-business-logic/testing';
import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { fail, ok } from '@cocooning/shared-kernel/utils';
import {
    API,
    JSON_BODY,
    SESSION_COOKIE,
    aGiftIdeasGateway,
    anApiRefusal,
    sentPhotoOf,
} from './__tests__/wishlist-gateway-test.context';
import { ApiGiftIdeaPhotosGateway } from './api-gift-idea-photos.gateway';

const GIFT_IDEA_ID = A_GIFT_IDEA.giftIdeaId;
const PHOTO_URL = `${API}/gift-ideas/${GIFT_IDEA_ID}/photo`;
const IMAGE = 'https://shop.example/echarpe.jpg';
const aGateway = () => aGiftIdeasGateway(ApiGiftIdeaPhotosGateway);

describe('Feature: the PWA reaches the photo of a gift idea (R14)', () => {
    let fakeFetch: FakeFetch;

    beforeEach(() => {
        fakeFetch = new FakeFetch();
        fakeFetch.install();
    });
    afterEach(() => fakeFetch.restore());

    it('sends the photo of the phone as multipart in the photo field', async () => {
        fakeFetch.givenResponse(200, JSON.stringify(A_GIFT_IDEA));
        await expect(
            aGateway().upload(GIFT_IDEA_ID, A_WISH_PHOTO_UPLOAD),
        ).resolves.toEqual(ok(A_GIFT_IDEA));
        const [call] = fakeFetch.calls;
        expect(call).toMatchObject({ url: PHOTO_URL, method: 'PUT' });
        await expect(sentPhotoOf(call)).resolves.toEqual({
            fileName: A_WISH_PHOTO_UPLOAD.fileName,
            contentType: A_WISH_PHOTO_UPLOAD.contentType,
            bytes: A_WISH_PHOTO_UPLOAD.bytes,
        });
    });

    it('keeps the image found, then removes the photo from a 204', async () => {
        fakeFetch.givenResponse(200, JSON.stringify(A_GIFT_IDEA));
        await aGateway().setFromLink(GIFT_IDEA_ID, { imageUrl: ` ${IMAGE} ` });
        fakeFetch.givenResponse(204, '');
        await expect(aGateway().remove(GIFT_IDEA_ID)).resolves.toEqual(
            ok(null),
        );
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
        await expect(aGateway().getFile(GIFT_IDEA_ID)).resolves.toEqual(
            ok(A_WISH_PHOTO_FILE),
        );
        expect(fakeFetch.calls[0]).toMatchObject({
            url: PHOTO_URL,
            method: 'GET',
        });
    });

    it('returns an idea without photo with its backend code', async () => {
        const code = WishlistExceptionCodeEnum.GIFT_IDEA_PHOTO_NOT_FOUND;
        fakeFetch.givenResponse(404, anApiRefusal(404, code));
        await expect(aGateway().getFile(GIFT_IDEA_ID)).resolves.toEqual(
            fail({
                code: ApiErrorCodeEnum.NOT_FOUND,
                message: 'Refused',
                backendCode: code,
            }),
        );
    });

    it('refuses an image that is no address without calling the API', async () => {
        const result = await aGateway().setFromLink(GIFT_IDEA_ID, {
            imageUrl: 'echarpe',
        });
        expect(result.success === false && result.error.code).toBe(
            ApiErrorCodeEnum.VALIDATION_ERROR,
        );
        expect(fakeFetch.calls).toEqual([]);
    });
});
