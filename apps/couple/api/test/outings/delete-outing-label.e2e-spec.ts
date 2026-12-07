import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { readOutingEvents } from '@cocooning/couple-e2e-shared/fixtures';
import { OutingLabelDeletedEvent } from '@cocooning/couple-server-business-logic/outings';
import { OutingsTestApp } from './outings-test-app';
import {
    COUPLE_ID,
    PARTNER_A,
    PARTNER_B,
    STRANGER,
    aWalk,
    refusal,
} from './outings-test-data';

describe('Feature: a partner deletes a date label (R8)', () => {
    const outings = new OutingsTestApp();
    let labels: Record<string, string>;

    beforeAll(() => outings.start());
    afterAll(() => outings.stop());
    beforeEach(async () => {
        await outings.reset();
        labels = await outings.starterLabelIds(PARTNER_A);
    });

    it('answers 204 for a label no date carries, and writes its outbox row', async () => {
        const voyage = labels['Voyage'] ?? '';
        expect(await outings.deleteLabel(PARTNER_B, voyage)).toEqual({
            status: 204,
            body: null,
        });
        const events = await readOutingEvents(outings.prisma, voyage);
        expect(events[1]).toEqual({
            eventName: OutingLabelDeletedEvent.EVENT_NAME,
            coupleId: COUPLE_ID,
            aggregateId: voyage,
            userId: PARTNER_B,
            version: 2,
            published: false,
            eventData: null,
        });
    });

    it('answers 409 for the Restaurant', async () => {
        expect(
            await outings.deleteLabel(PARTNER_A, labels['Restaurant'] ?? ''),
        ).toEqual(
            refusal(
                409,
                OutingsExceptionCodeEnum.OUTING_LABEL_UNDELETABLE,
                'The restaurant label is never deleted',
            ),
        );
    });

    it('answers 409 with the number of dates the reader sees, never the other partner’s private ones', async () => {
        const bar = labels['Bar'] ?? '';
        await outings.create(PARTNER_A, aWalk(bar));
        await outings.create(PARTNER_A, aWalk(bar), 'PRIVATE');
        const done = await outings.createdId(PARTNER_B, aWalk(bar));
        await outings.markDone(PARTNER_B, done);
        const inUse = (outingCount: number) =>
            refusal(
                409,
                OutingsExceptionCodeEnum.OUTING_LABEL_IN_USE,
                'The outing label is carried by outings',
                { outingCount },
            );
        expect(await outings.deleteLabel(PARTNER_A, bar)).toEqual(inUse(3));
        expect(await outings.deleteLabel(PARTNER_B, bar)).toEqual(inUse(2));
    });

    it('answers 404 to another couple', async () => {
        expect(
            (await outings.deleteLabel(STRANGER, labels['Bar'] ?? '')).status,
        ).toBe(404);
    });
});
