import { FakeFetch } from '@cocooning/client-infrastructure/testing';
import {
    A_DONE_OUTING,
    AN_OUTING_PHOTO_FILE,
    AN_OUTING_PHOTO_UPLOAD,
} from '@cocooning/couple-client-business-logic/testing';
import { ok } from '@cocooning/shared-kernel/utils';
import {
    anOutingPhotosGateway,
    API,
    sentPhotoOf,
} from './__tests__/outings-gateway-test.context';
import { ApiOutingMemoryPhotosGateway } from './api-outing-memory-photos.gateway';

const OUTING_ID = A_DONE_OUTING.outingId;
const MEMORY_ID = '01936b2e-7c4a-7000-8000-000000000b21';
const PHOTO_URL = `${API}/outings/${OUTING_ID}/memories/${MEMORY_ID}/photo`;
const aGateway = () => anOutingPhotosGateway(ApiOutingMemoryPhotosGateway);

describe('Feature: the PWA reaches the photo of a memory (R12)', () => {
    let fakeFetch: FakeFetch;

    beforeEach(() => {
        fakeFetch = new FakeFetch();
        fakeFetch.install();
    });
    afterEach(() => fakeFetch.restore());

    it('sends the photo as multipart, reads its bytes, removes it from a 204', async () => {
        fakeFetch.givenResponse(200, JSON.stringify(A_DONE_OUTING));
        await expect(
            aGateway().upload(OUTING_ID, MEMORY_ID, AN_OUTING_PHOTO_UPLOAD),
        ).resolves.toEqual(ok(A_DONE_OUTING));
        await expect(sentPhotoOf(fakeFetch.calls[0])).resolves.toMatchObject({
            fileName: AN_OUTING_PHOTO_UPLOAD.fileName,
        });
        fakeFetch.givenBytesResponse(
            200,
            AN_OUTING_PHOTO_FILE.bytes,
            'image/jpeg',
        );
        await expect(aGateway().getFile(OUTING_ID, MEMORY_ID)).resolves.toEqual(
            ok(AN_OUTING_PHOTO_FILE),
        );
        fakeFetch.givenResponse(204, '');
        await expect(aGateway().remove(OUTING_ID, MEMORY_ID)).resolves.toEqual(
            ok(null),
        );
        expect(
            fakeFetch.calls.map(({ url, method }) => `${method} ${url}`),
        ).toEqual([
            `PUT ${PHOTO_URL}`,
            `GET ${PHOTO_URL}`,
            `DELETE ${PHOTO_URL}`,
        ]);
    });
});
