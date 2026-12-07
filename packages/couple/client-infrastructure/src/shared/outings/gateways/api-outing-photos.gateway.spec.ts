import { FakeFetch } from '@cocooning/client-infrastructure/testing';
import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import {
    AN_OUTING,
    AN_OUTING_LINK_PREVIEW,
    AN_OUTING_PHOTO_FILE,
    AN_OUTING_PHOTO_UPLOAD,
} from '@cocooning/couple-client-business-logic/testing';
import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { fail, ok } from '@cocooning/shared-kernel/utils';
import {
    anApiRefusal,
    anOutingPhotosGateway,
    API,
    JSON_BODY,
    SESSION_COOKIE,
    sentPhotoOf,
} from './__tests__/outings-gateway-test.context';
import { ApiOutingPhotosGateway } from './api-outing-photos.gateway';

const OUTING_ID = AN_OUTING.outingId;
const PHOTO_URL = `${API}/outings/${OUTING_ID}/photo`;
const LINK = 'https://damimmo.example';
const IMAGE = 'https://damimmo.example/salle.jpg';
const aGateway = () => anOutingPhotosGateway(ApiOutingPhotosGateway);
const sentJson = (body: unknown) => ({
    headers: { ...JSON_BODY, ...SESSION_COOKIE },
    body: JSON.stringify(body),
});

describe('Feature: the PWA reaches the photo of a date and « Remplir » (R3, R6)', () => {
    let fakeFetch: FakeFetch;

    beforeEach(() => {
        fakeFetch = new FakeFetch();
        fakeFetch.install();
    });
    afterEach(() => fakeFetch.restore());

    it('sends the photo of the phone as multipart in the photo field', async () => {
        fakeFetch.givenResponse(200, JSON.stringify(AN_OUTING));
        await expect(
            aGateway().upload(OUTING_ID, AN_OUTING_PHOTO_UPLOAD),
        ).resolves.toEqual(ok(AN_OUTING));
        const [call] = fakeFetch.calls;
        expect(call).toMatchObject({ url: PHOTO_URL, method: 'PUT' });
        await expect(sentPhotoOf(call)).resolves.toEqual({
            fileName: AN_OUTING_PHOTO_UPLOAD.fileName,
            contentType: AN_OUTING_PHOTO_UPLOAD.contentType,
            bytes: AN_OUTING_PHOTO_UPLOAD.bytes,
        });
    });

    it('reads « Remplir », keeps the image found, then removes the photo from a 204', async () => {
        fakeFetch.givenResponse(200, JSON.stringify(AN_OUTING_LINK_PREVIEW));
        await expect(
            aGateway().previewLink({ url: ` ${LINK} ` }),
        ).resolves.toEqual(ok(AN_OUTING_LINK_PREVIEW));
        fakeFetch.givenResponse(200, JSON.stringify(AN_OUTING));
        await aGateway().setFromLink(OUTING_ID, { imageUrl: IMAGE });
        fakeFetch.givenResponse(204, '');
        await expect(aGateway().remove(OUTING_ID)).resolves.toEqual(ok(null));
        expect(fakeFetch.calls).toEqual([
            {
                url: `${API}/outing-link-previews`,
                method: 'POST',
                ...sentJson({ url: LINK }),
            },
            {
                url: `${PHOTO_URL}/from-link`,
                method: 'PUT',
                ...sentJson({ imageUrl: IMAGE }),
            },
            expect.objectContaining({ url: PHOTO_URL, method: 'DELETE' }),
        ]);
    });

    it('reads the bytes of the photo in a format of an instant photo', async () => {
        fakeFetch.givenBytesResponse(
            200,
            AN_OUTING_PHOTO_FILE.bytes,
            'image/jpeg',
        );
        await expect(aGateway().getFile(OUTING_ID)).resolves.toEqual(
            ok(AN_OUTING_PHOTO_FILE),
        );
        fakeFetch.givenBytesResponse(
            200,
            AN_OUTING_PHOTO_FILE.bytes,
            'text/html',
        );
        const unknown = await aGateway().getFile(OUTING_ID);
        expect(unknown.success === false && unknown.error.code).toBe(
            ApiErrorCodeEnum.INVALID_RESPONSE,
        );
    });

    it('returns a page that cannot be read with its backend code (R6)', async () => {
        const code = OutingsExceptionCodeEnum.OUTING_LINK_UNREADABLE;
        fakeFetch.givenResponse(422, anApiRefusal(422, code));
        await expect(aGateway().previewLink({ url: LINK })).resolves.toEqual(
            fail({
                code: ApiErrorCodeEnum.VALIDATION_ERROR,
                message: 'Refused',
                backendCode: code,
            }),
        );
    });

    it('refuses a link that is not http(s) without calling the API', async () => {
        const result = await aGateway().setFromLink(OUTING_ID, {
            imageUrl: 'ftp://x',
        });
        expect(result.success === false && result.error.code).toBe(
            ApiErrorCodeEnum.VALIDATION_ERROR,
        );
        expect(fakeFetch.calls).toEqual([]);
    });
});
