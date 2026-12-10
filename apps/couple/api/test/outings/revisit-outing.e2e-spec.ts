import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { readOutingEvents } from '@cocooning/couple-e2e-shared/fixtures';
import { OutingRevisitedEvent } from '@cocooning/couple-server-business-logic/outings';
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

describe('Feature: « On y retourne » (R14)', () => {
    const outings = new OutingsTestApp();
    let outingId: string;

    beforeAll(() => outings.start());
    afterAll(() => outings.stop());
    beforeEach(async () => {
        await outings.reset();
        const label = (await outings.starterLabelIds(PARTNER_A))['Bar'] ?? '';
        outingId = await outings.createdId(PARTNER_A, aWalk(label));
        await outings.markDone(PARTNER_A, outingId);
    });

    it('lets the partner put it back in the list with its memories: 200, an outbox row', async () => {
        const response = await outings.revisit(PARTNER_B, outingId);
        expect(response.status).toBe(200);
        expect(outingOf(response)).toMatchObject({
            status: 'PLANNED',
            memories: [{ day: TODAY, note: null }],
        });
        const events = await readOutingEvents(outings.prisma, outingId);
        expect(events[2]).toEqual({
            eventName: OutingRevisitedEvent.EVENT_NAME,
            coupleId: COUPLE_ID,
            aggregateId: outingId,
            userId: PARTNER_B,
            version: 3,
            published: false,
            eventData: { visibility: 'SHARED', title: 'Canal Saint-Martin' },
        });
        const again = await outings.markDone(PARTNER_A, outingId, {
            day: '2026-12-24',
            note: null,
        });
        expect(outingOf(again).memories.map(({ day }) => day)).toEqual([
            '2026-12-24',
            TODAY,
        ]);
    });

    it('answers 409 for a planned date, 404 to another couple', async () => {
        await outings.revisit(PARTNER_A, outingId);
        expect(await outings.revisit(PARTNER_A, outingId)).toEqual(
            refusal(
                409,
                OutingsExceptionCodeEnum.OUTING_STATUS_INVALID,
                'The outing is not in the status this action needs',
            ),
        );
        expect((await outings.revisit(STRANGER, outingId)).status).toBe(404);
    });
});
