import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { readOutingEvents } from '@cocooning/couple-e2e-shared/fixtures';
import { OutingDeletedEvent } from '@cocooning/couple-server-business-logic/outings';
import { OutingsTestApp } from './outings-test-app';
import {
    COUPLE_ID,
    PARTNER_A,
    PARTNER_B,
    PNG_PHOTO,
    STRANGER,
    aWalk,
    outingOf,
    photoFileKeyOf,
    refusal,
} from './outings-test-data';

const NOT_FOUND = refusal(
    404,
    OutingsExceptionCodeEnum.OUTING_NOT_FOUND,
    'Outing not found',
);

describe('Feature: a partner deletes a date (R1)', () => {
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

    it('deletes the files of the photos of the date and of its memories (decision 0069)', async () => {
        const outingId = await outings.createdId(PARTNER_A, walk);
        const done = outingOf(await outings.markDone(PARTNER_A, outingId));
        const memoryId = done.memories[0]?.outingMemoryId ?? '';
        const { photoId } = outingOf(
            await outings.uploadPhoto(PARTNER_A, outingId),
        );
        const withMemoryPhoto = outingOf(
            await outings.uploadPhoto(PARTNER_A, outingId, PNG_PHOTO, memoryId),
        );
        await outings.delete(PARTNER_B, outingId);
        const keys = [photoId, withMemoryPhoto.memories[0]?.photoId ?? null];
        await expect(
            Promise.all(
                keys.map((key) =>
                    outings.fileStorage.read(photoFileKeyOf(key)),
                ),
            ),
        ).resolves.toEqual([null, null]);
    });

    it('lets the partner delete a shared date done, with its memories: 204, softly, an outbox row', async () => {
        const outingId = await outings.createdId(PARTNER_A, walk);
        await outings.markDone(PARTNER_A, outingId);
        expect(await outings.delete(PARTNER_B, outingId)).toEqual({
            status: 204,
            body: null,
        });
        expect(await outings.get(PARTNER_A, outingId)).toEqual(NOT_FOUND);
        const events = await readOutingEvents(outings.prisma, outingId);
        expect(events[2]).toEqual({
            eventName: OutingDeletedEvent.EVENT_NAME,
            coupleId: COUPLE_ID,
            aggregateId: outingId,
            userId: PARTNER_B,
            version: 3,
            published: false,
            eventData: { visibility: 'SHARED', title: 'Canal Saint-Martin' },
        });
    });

    it('answers 404 to the partner for a private date, and to another couple', async () => {
        const secret = await outings.createdId(PARTNER_A, walk, 'PRIVATE');
        expect(await outings.delete(PARTNER_B, secret)).toEqual(NOT_FOUND);
        expect(await outings.delete(STRANGER, secret)).toEqual(NOT_FOUND);
        expect((await outings.get(PARTNER_A, secret)).status).toBe(200);
    });
});
