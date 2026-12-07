import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { OutingsTestApp } from './outings-test-app';
import {
    PARTNER_A,
    PARTNER_B,
    PNG_PHOTO,
    STRANGER,
    UNKNOWN_ID,
    aWalk,
    fileRefusalOf,
    refusal,
} from './outings-test-data';

const notFound = refusal(
    404,
    OutingsExceptionCodeEnum.OUTING_NOT_FOUND,
    'Outing not found',
);

describe('Feature: read the photo of a date (R1)', () => {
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

    it.each([
        ['the author', PARTNER_A],
        ['the partner', PARTNER_B],
    ])(
        'gives %s the bytes of a shared date with the type read when it was stored',
        async (_label, reader) => {
            const outingId = await outings.createdId(PARTNER_A, walk);
            await outings.uploadPhoto(PARTNER_A, outingId, PNG_PHOTO);
            expect(await outings.photo(reader, outingId)).toEqual({
                status: 200,
                contentType: 'image/png',
                bytes: PNG_PHOTO,
            });
        },
    );

    it('answers 404 OUTING_PHOTO_NOT_FOUND for a date without a photo', async () => {
        const outingId = await outings.createdId(PARTNER_A, walk);
        expect(fileRefusalOf(await outings.photo(PARTNER_B, outingId))).toEqual(
            refusal(
                404,
                OutingsExceptionCodeEnum.OUTING_PHOTO_NOT_FOUND,
                'No photo',
            ),
        );
    });

    it('answers 404 OUTING_NOT_FOUND to the partner for the photo of a private date, which its author reads (R1)', async () => {
        const secret = await outings.createdId(PARTNER_A, walk, 'PRIVATE');
        await outings.uploadPhoto(PARTNER_A, secret, PNG_PHOTO);
        expect(fileRefusalOf(await outings.photo(PARTNER_B, secret))).toEqual(
            notFound,
        );
        expect((await outings.photo(PARTNER_A, secret)).status).toBe(200);
    });

    it('answers 404 OUTING_NOT_FOUND to another couple and for an unknown date', async () => {
        const outingId = await outings.createdId(PARTNER_A, walk);
        await outings.uploadPhoto(PARTNER_A, outingId);
        expect(fileRefusalOf(await outings.photo(STRANGER, outingId))).toEqual(
            notFound,
        );
        expect(
            fileRefusalOf(await outings.photo(PARTNER_A, UNKNOWN_ID)),
        ).toEqual(notFound);
    });
});
