import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { readOutingEvents } from '@cocooning/couple-e2e-shared/fixtures';
import { OutingPhotoAddedEvent } from '@cocooning/couple-server-business-logic/outings';
import { INSTANT_PHOTO_MAX_BYTES } from '@cocooning/couple-shared-kernel/limits';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { OutingsTestApp } from './outings-test-app';
import {
    ALONE,
    COUPLE_ID,
    GIF_IMAGE,
    JPEG_PHOTO,
    PARTNER_A,
    PARTNER_B,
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
const invalidPhoto = refusal(
    422,
    OutingsExceptionCodeEnum.OUTING_PHOTO_INVALID,
    'Invalid outing photo content',
);

describe('Feature: a photo of the phone for a date (R1, R3, decision 0069)', () => {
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

    it('lets the other partner give a shared date a photo: 200, its photo id, its file under the couple', async () => {
        const outingId = await outings.createdId(PARTNER_A, walk);
        const response = await outings.uploadPhoto(
            PARTNER_B,
            outingId,
            PNG_PHOTO,
        );
        expect(response.status).toBe(200);
        const { photoId } = outingOf(response);
        expect(photoId).not.toBeNull();
        await expect(
            outings.fileStorage.read(photoFileKeyOf(photoId)),
        ).resolves.toMatchObject({ contentType: 'image/png' });
        expect(outingOf(await outings.get(PARTNER_A, outingId)).photoId).toBe(
            photoId,
        );
    });

    it('writes a photo added outbox row, without the bytes', async () => {
        const outingId = await outings.createdId(PARTNER_A, walk);
        await outings.uploadPhoto(PARTNER_A, outingId);
        const events = await readOutingEvents(outings.prisma, outingId);
        expect(events[1]).toEqual({
            eventName: OutingPhotoAddedEvent.EVENT_NAME,
            coupleId: COUPLE_ID,
            aggregateId: outingId,
            userId: PARTNER_A,
            version: 2,
            published: false,
            eventData: {
                visibility: 'SHARED',
                title: 'Canal Saint-Martin',
                outingMemoryId: null,
            },
        });
    });

    it('replaces a former photo and deletes its file', async () => {
        const outingId = await outings.createdId(PARTNER_A, walk);
        const first = outingOf(await outings.uploadPhoto(PARTNER_A, outingId));
        const second = outingOf(
            await outings.uploadPhoto(PARTNER_A, outingId, PNG_PHOTO),
        );
        expect(second.photoId).not.toBe(first.photoId);
        await expect(
            outings.fileStorage.read(photoFileKeyOf(first.photoId)),
        ).resolves.toBeNull();
    });

    describe('Scenario: a file that is not an accepted photo', () => {
        it('refuses a GIF, and a form without the photo, with 422 OUTING_PHOTO_INVALID', async () => {
            const outingId = await outings.createdId(PARTNER_A, walk);
            expect(
                await outings.uploadPhoto(PARTNER_A, outingId, GIF_IMAGE),
            ).toEqual(invalidPhoto);
            expect(
                await outings
                    .as(PARTNER_A)
                    .putForm(
                        ApiRouterEnum.OUTING_PHOTO_UPLOAD.replace(
                            ':outingId',
                            outingId,
                        ),
                        new FormData(),
                    ),
            ).toEqual(invalidPhoto);
        });

        it('refuses a photo heavier than INSTANT_PHOTO_MAX_BYTES with 422 OUTING_PHOTO_TOO_LARGE, stopped by multer', async () => {
            const outingId = await outings.createdId(PARTNER_A, walk);
            const tooLarge = new Uint8Array(INSTANT_PHOTO_MAX_BYTES + 1);
            tooLarge.set(JPEG_PHOTO);
            expect(
                await outings.uploadPhoto(PARTNER_A, outingId, tooLarge),
            ).toEqual(
                refusal(
                    422,
                    OutingsExceptionCodeEnum.OUTING_PHOTO_TOO_LARGE,
                    'Outing photo too large',
                    { max: INSTANT_PHOTO_MAX_BYTES },
                ),
            );
        });
    });

    it('answers 404 to the partner on a private date of the author, and to another couple (R1)', async () => {
        const secret = await outings.createdId(PARTNER_A, walk, 'PRIVATE');
        expect(await outings.uploadPhoto(PARTNER_B, secret)).toEqual(notFound);
        expect(await outings.uploadPhoto(STRANGER, secret)).toEqual(notFound);
        expect(outingOf(await outings.get(PARTNER_A, secret)).photoId).toBe(
            null,
        );
        expect((await outings.uploadPhoto(PARTNER_A, secret)).status).toBe(200);
    });

    it('answers 404 without a formed couple', async () => {
        const outingId = await outings.createdId(PARTNER_A, walk);
        expect((await outings.uploadPhoto(ALONE, outingId)).status).toBe(404);
    });
});
