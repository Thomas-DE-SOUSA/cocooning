import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { readOutingEvents } from '@cocooning/couple-e2e-shared/fixtures';
import { OutingMarkedDoneEvent } from '@cocooning/couple-server-business-logic/outings';
import { OutingsTestApp } from './outings-test-app';
import {
    COUPLE_ID,
    PARTNER_A,
    PARTNER_B,
    STRANGER,
    TODAY,
    aWalk,
    outingOf,
    refusal,
} from './outings-test-data';

describe('Feature: « On l’a fait » (R12, R13)', () => {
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

    it('lets the partner mark a shared date done today: 200, a memory, an outbox row without the word', async () => {
        const outingId = await outings.createdId(PARTNER_A, walk);
        const response = await outings.markDone(PARTNER_B, outingId, {
            day: null,
            note: ' Magnifique ',
        });
        expect(response.status).toBe(200);
        const done = outingOf(response);
        expect(done).toMatchObject({ status: 'DONE', visibility: 'SHARED' });
        const [memory] = done.memories;
        expect(memory).toEqual({
            outingMemoryId: memory?.outingMemoryId,
            day: TODAY,
            note: 'Magnifique',
            photoId: null,
        });
        const events = await readOutingEvents(outings.prisma, outingId);
        expect(events[1]).toEqual({
            eventName: OutingMarkedDoneEvent.EVENT_NAME,
            coupleId: COUPLE_ID,
            aggregateId: outingId,
            userId: PARTNER_B,
            version: 2,
            published: false,
            eventData: { outingMemoryId: memory?.outingMemoryId },
        });
    });

    it('shares a private date of the author once done (R13)', async () => {
        const secret = await outings.createdId(PARTNER_A, walk, 'PRIVATE');
        await outings.markDone(PARTNER_A, secret, {
            day: '2026-12-01',
            note: null,
        });
        expect((await outings.get(PARTNER_B, secret)).status).toBe(200);
    });

    it('answers 404 to the partner for a private date and to another couple, 409 when already done, 422 for a wrong day', async () => {
        const secret = await outings.createdId(PARTNER_A, walk, 'PRIVATE');
        const notFound = refusal(
            404,
            OutingsExceptionCodeEnum.OUTING_NOT_FOUND,
            'Outing not found',
        );
        expect(await outings.markDone(PARTNER_B, secret)).toEqual(notFound);
        expect(await outings.markDone(STRANGER, secret)).toEqual(notFound);
        expect(
            (
                await outings.markDone(PARTNER_A, secret, {
                    day: '2026-02-30',
                    note: null,
                })
            ).status,
        ).toBe(422);
        await outings.markDone(PARTNER_A, secret);
        expect((await outings.markDone(PARTNER_A, secret)).status).toBe(409);
    });
});
