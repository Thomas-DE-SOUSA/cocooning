import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { readOutingEvents } from '@cocooning/couple-e2e-shared/fixtures';
import { OutingMemoryEditedEvent } from '@cocooning/couple-server-business-logic/outings';
import { OutingsTestApp } from './outings-test-app';
import {
    COUPLE_ID,
    PARTNER_A,
    PARTNER_B,
    STRANGER,
    UNKNOWN_ID,
    aWalk,
    outingOf,
    refusal,
} from './outings-test-data';

describe('Feature: a partner corrects a memory (R12)', () => {
    const outings = new OutingsTestApp();
    let outingId: string;
    let memoryId: string;

    beforeAll(() => outings.start());
    afterAll(() => outings.stop());
    beforeEach(async () => {
        await outings.reset();
        const label = (await outings.starterLabelIds(PARTNER_A))['Bar'] ?? '';
        outingId = await outings.createdId(PARTNER_A, aWalk(label));
        const done = outingOf(await outings.markDone(PARTNER_A, outingId));
        memoryId = done.memories[0]?.outingMemoryId ?? '';
    });

    const NEW_MEMORY = { day: '2026-11-30', note: ' Pluie ' };

    it('answers 200 with the memory rewritten, and writes its outbox row', async () => {
        const response = await outings.editMemory(
            PARTNER_B,
            outingId,
            memoryId,
            NEW_MEMORY,
        );
        expect(response.status).toBe(200);
        expect(outingOf(response).memories).toEqual([
            {
                outingMemoryId: memoryId,
                day: '2026-11-30',
                note: 'Pluie',
                photoId: null,
            },
        ]);
        const events = await readOutingEvents(outings.prisma, outingId);
        expect(events[2]).toEqual({
            eventName: OutingMemoryEditedEvent.EVENT_NAME,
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

    it('answers 404 to an unknown memory and to another couple, 422 without a day', async () => {
        expect(
            await outings.editMemory(
                PARTNER_A,
                outingId,
                UNKNOWN_ID,
                NEW_MEMORY,
            ),
        ).toEqual(
            refusal(
                404,
                OutingsExceptionCodeEnum.OUTING_MEMORY_NOT_FOUND,
                'Outing memory not found',
            ),
        );
        expect(
            (await outings.editMemory(STRANGER, outingId, memoryId, NEW_MEMORY))
                .status,
        ).toBe(404);
        expect(
            (
                await outings.editMemory(PARTNER_A, outingId, memoryId, {
                    day: null,
                    note: null,
                })
            ).status,
        ).toBe(422);
    });
});
