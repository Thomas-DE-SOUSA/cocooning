import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { readOutingEvents } from '@cocooning/couple-e2e-shared/fixtures';
import { OutingPhotoAddedEvent } from '@cocooning/couple-server-business-logic/outings';
import { OutingsTestApp } from './outings-test-app';
import {
    COUPLE_ID,
    GIF_IMAGE,
    PARTNER_A,
    PARTNER_B,
    PNG_PHOTO,
    STRANGER,
    UNKNOWN_ID,
    aWalk,
    fileRefusalOf,
    outingOf,
    photoFileKeyOf,
    refusal,
} from './outings-test-data';

const notFound = refusal(
    404,
    OutingsExceptionCodeEnum.OUTING_NOT_FOUND,
    'Outing not found',
);

describe('Feature: the photo of a memory (R1, R12, decision 0069)', () => {
    const outings = new OutingsTestApp();
    let outingId: string;
    let memoryId: string;

    beforeAll(() => outings.start());
    afterAll(() => outings.stop());
    beforeEach(async () => {
        await outings.reset();
        const walk = aWalk(
            (await outings.starterLabelIds(PARTNER_A))['Balade'] ?? '',
        );
        outingId = await outings.createdId(PARTNER_A, walk);
        const done = outingOf(await outings.markDone(PARTNER_A, outingId));
        memoryId = done.memories[0]?.outingMemoryId ?? '';
    });

    const photoIdOf = async (): Promise<string | null> =>
        outingOf(await outings.get(PARTNER_A, outingId)).memories[0]?.photoId ??
        null;

    it('lets the partner give a memory a photo, read by both, with a photo added outbox row', async () => {
        const response = await outings.uploadPhoto(
            PARTNER_B,
            outingId,
            PNG_PHOTO,
            memoryId,
        );
        expect(response.status).toBe(200);
        const photoId = outingOf(response).memories[0]?.photoId ?? null;
        expect(photoId).not.toBeNull();
        expect(outingOf(response).photoId).toBeNull();
        const expected = {
            status: 200,
            contentType: 'image/png',
            bytes: PNG_PHOTO,
        };
        expect(await outings.photo(PARTNER_A, outingId, memoryId)).toEqual(
            expected,
        );
        expect(await outings.photo(PARTNER_B, outingId, memoryId)).toEqual(
            expected,
        );
        const events = await readOutingEvents(outings.prisma, outingId);
        expect(events[2]).toEqual({
            eventName: OutingPhotoAddedEvent.EVENT_NAME,
            coupleId: COUPLE_ID,
            aggregateId: outingId,
            userId: PARTNER_B,
            version: 3,
            published: false,
            eventData: {
                visibility: 'SHARED',
                title: 'Canal Saint-Martin',
                outingMemoryId: memoryId,
            },
        });
    });

    it('lets the partner remove it: 204, the memory without photo, its file deleted', async () => {
        await outings.uploadPhoto(PARTNER_A, outingId, PNG_PHOTO, memoryId);
        const photoId = await photoIdOf();
        expect(
            await outings.removePhoto(PARTNER_B, outingId, memoryId),
        ).toEqual({ status: 204, body: null });
        expect(await photoIdOf()).toBeNull();
        await expect(
            outings.fileStorage.read(photoFileKeyOf(photoId)),
        ).resolves.toBeNull();
        expect(
            fileRefusalOf(await outings.photo(PARTNER_A, outingId, memoryId)),
        ).toEqual(
            refusal(
                404,
                OutingsExceptionCodeEnum.OUTING_PHOTO_NOT_FOUND,
                'No photo',
            ),
        );
    });

    it('refuses a GIF with 422 and an unknown memory with 404 OUTING_MEMORY_NOT_FOUND', async () => {
        expect(
            (
                await outings.uploadPhoto(
                    PARTNER_A,
                    outingId,
                    GIF_IMAGE,
                    memoryId,
                )
            ).status,
        ).toBe(422);
        expect(
            await outings.uploadPhoto(
                PARTNER_A,
                outingId,
                PNG_PHOTO,
                UNKNOWN_ID,
            ),
        ).toEqual(
            refusal(
                404,
                OutingsExceptionCodeEnum.OUTING_MEMORY_NOT_FOUND,
                'Outing memory not found',
            ),
        );
    });

    it('answers 404 to another couple on every route', async () => {
        await outings.uploadPhoto(PARTNER_A, outingId, PNG_PHOTO, memoryId);
        expect(
            await outings.uploadPhoto(STRANGER, outingId, PNG_PHOTO, memoryId),
        ).toEqual(notFound);
        expect(
            fileRefusalOf(await outings.photo(STRANGER, outingId, memoryId)),
        ).toEqual(notFound);
        expect(await outings.removePhoto(STRANGER, outingId, memoryId)).toEqual(
            notFound,
        );
    });

    it('answers 404 to the partner on every route once the author made the date private again (R1, R2, R14)', async () => {
        await outings.uploadPhoto(PARTNER_A, outingId, PNG_PHOTO, memoryId);
        await outings.revisit(PARTNER_A, outingId);
        await outings.makePrivate(PARTNER_A, outingId);
        expect(
            await outings.uploadPhoto(PARTNER_B, outingId, PNG_PHOTO, memoryId),
        ).toEqual(notFound);
        expect(
            fileRefusalOf(await outings.photo(PARTNER_B, outingId, memoryId)),
        ).toEqual(notFound);
        expect(
            await outings.removePhoto(PARTNER_B, outingId, memoryId),
        ).toEqual(notFound);
        expect(
            (await outings.photo(PARTNER_A, outingId, memoryId)).status,
        ).toBe(200);
    });
});
