import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { OutingsTestApp } from './outings-test-app';
import {
    PARTNER_A,
    PARTNER_B,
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

describe('Feature: remove the photo of a date (R1, R3)', () => {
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

    it('lets the other partner remove it: 204, the date without photo, its file deleted', async () => {
        const outingId = await outings.createdId(PARTNER_A, walk);
        const { photoId } = outingOf(
            await outings.uploadPhoto(PARTNER_A, outingId),
        );
        expect(await outings.removePhoto(PARTNER_B, outingId)).toEqual({
            status: 204,
            body: null,
        });
        expect(outingOf(await outings.get(PARTNER_A, outingId)).photoId).toBe(
            null,
        );
        await expect(
            outings.fileStorage.read(photoFileKeyOf(photoId)),
        ).resolves.toBeNull();
    });

    it('answers 404 OUTING_PHOTO_NOT_FOUND for a date without a photo', async () => {
        const outingId = await outings.createdId(PARTNER_A, walk);
        expect(await outings.removePhoto(PARTNER_A, outingId)).toEqual(
            refusal(
                404,
                OutingsExceptionCodeEnum.OUTING_PHOTO_NOT_FOUND,
                'No photo',
            ),
        );
    });

    it('answers 404 to the partner on a private date of the author, and to another couple, keeping the photo (R1)', async () => {
        const secret = await outings.createdId(PARTNER_A, walk, 'PRIVATE');
        const { photoId } = outingOf(
            await outings.uploadPhoto(PARTNER_A, secret),
        );
        expect(await outings.removePhoto(PARTNER_B, secret)).toEqual(notFound);
        expect(await outings.removePhoto(STRANGER, secret)).toEqual(notFound);
        expect(outingOf(await outings.get(PARTNER_A, secret)).photoId).toBe(
            photoId,
        );
    });
});
