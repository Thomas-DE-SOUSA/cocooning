import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { OutingsTestApp } from './outings-test-app';
import {
    GIF_IMAGE,
    PARTNER_A,
    PARTNER_B,
    PLACE_IMAGE,
    PNG_PHOTO,
    STRANGER,
    aWalk,
    outingOf,
    photoFileKeyOf,
    refusal,
} from './outings-test-data';

const notFound = refusal(
    404,
    OutingsExceptionCodeEnum.OUTING_NOT_FOUND,
    'Outing not found',
);

describe('Feature: the image « Remplir » found becomes the photo of the date (R6, decision 0069)', () => {
    const outings = new OutingsTestApp();
    let walk: ReturnType<typeof aWalk>;

    beforeAll(() => outings.start());
    afterAll(() => outings.stop());
    beforeEach(async () => {
        await outings.reset();
        walk = aWalk(
            (await outings.starterLabelIds(PARTNER_A))['Balade'] ?? '',
        );
    });

    it('lets the partner keep the image: 200, the date with its photo, the bytes stored under the couple', async () => {
        outings.linkReader.givenImage(PLACE_IMAGE, PNG_PHOTO);
        const outingId = await outings.createdId(PARTNER_A, walk);
        const response = await outings.setPhotoFromLink(
            PARTNER_B,
            outingId,
            PLACE_IMAGE,
        );
        expect(response.status).toBe(200);
        const { photoId } = outingOf(response);
        await expect(
            outings.fileStorage.read(photoFileKeyOf(photoId)),
        ).resolves.toMatchObject({ content: PNG_PHOTO });
        expect(await outings.photo(PARTNER_A, outingId)).toEqual({
            status: 200,
            contentType: 'image/png',
            bytes: PNG_PHOTO,
        });
    });

    it('answers 422 and keeps the date without photo when the image is not a photo, or cannot be read', async () => {
        outings.linkReader.givenImage(PLACE_IMAGE, GIF_IMAGE);
        const outingId = await outings.createdId(PARTNER_A, walk);
        expect(
            await outings.setPhotoFromLink(PARTNER_A, outingId, PLACE_IMAGE),
        ).toEqual(
            refusal(
                422,
                OutingsExceptionCodeEnum.OUTING_PHOTO_INVALID,
                'Invalid outing photo content',
            ),
        );
        expect(
            await outings.setPhotoFromLink(
                PARTNER_A,
                outingId,
                'https://ailleurs.example/a.jpg',
            ),
        ).toEqual(
            refusal(
                422,
                OutingsExceptionCodeEnum.OUTING_LINK_FORBIDDEN,
                'The address may not be read',
            ),
        );
        expect(outingOf(await outings.get(PARTNER_A, outingId)).photoId).toBe(
            null,
        );
    });

    it('answers 404 to the partner on a private date of the author, and to another couple, before reading the image (R1)', async () => {
        outings.linkReader.givenImage(PLACE_IMAGE, PNG_PHOTO);
        const secret = await outings.createdId(PARTNER_A, walk, 'PRIVATE');
        expect(
            await outings.setPhotoFromLink(PARTNER_B, secret, PLACE_IMAGE),
        ).toEqual(notFound);
        expect(
            await outings.setPhotoFromLink(STRANGER, secret, PLACE_IMAGE),
        ).toEqual(notFound);
        expect(outings.linkReader.readAddresses).toEqual([]);
    });

    it('refuses an image address that is not http(s) with 422', async () => {
        const outingId = await outings.createdId(PARTNER_A, walk);
        expect(
            (await outings.setPhotoFromLink(PARTNER_A, outingId, 'ftp://x/a'))
                .status,
        ).toBe(422);
    });
});
