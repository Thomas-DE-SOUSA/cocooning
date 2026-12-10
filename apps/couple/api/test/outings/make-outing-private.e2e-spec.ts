import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { readOutingEvents } from '@cocooning/couple-e2e-shared/fixtures';
import { OutingMadePrivateEvent } from '@cocooning/couple-server-business-logic/outings';
import { OutingsTestApp } from './outings-test-app';
import {
    COUPLE_ID,
    PARTNER_A,
    PARTNER_B,
    STRANGER,
    aWalk,
    itemsOf,
    outingOf,
    refusal,
} from './outings-test-data';

describe('Feature: the author makes a shared date private (R2, R13)', () => {
    const outings = new OutingsTestApp();
    let outingId: string;

    beforeAll(() => outings.start());
    afterAll(() => outings.stop());
    beforeEach(async () => {
        await outings.reset();
        const label = (await outings.starterLabelIds(PARTNER_A))['Bar'] ?? '';
        outingId = await outings.createdId(PARTNER_A, aWalk(label));
    });

    it('answers 200, hides it from the partner, and writes its outbox row', async () => {
        const response = await outings.makePrivate(PARTNER_A, outingId);
        expect(response.status).toBe(200);
        expect(outingOf(response).visibility).toBe('PRIVATE');
        expect(itemsOf(await outings.listPlanned(PARTNER_B))).toEqual([]);
        const events = await readOutingEvents(outings.prisma, outingId);
        expect(events[1]).toEqual({
            eventName: OutingMadePrivateEvent.EVENT_NAME,
            coupleId: COUPLE_ID,
            aggregateId: outingId,
            userId: PARTNER_A,
            version: 2,
            published: false,
            eventData: { visibility: 'PRIVATE', title: 'Canal Saint-Martin' },
        });
    });

    it('answers 403 to the partner (R2), 404 to another couple', async () => {
        expect(await outings.makePrivate(PARTNER_B, outingId)).toEqual(
            refusal(
                403,
                OutingsExceptionCodeEnum.OUTING_RESERVED_TO_OWNER,
                'Reserved to the author of the outing',
            ),
        );
        expect(await outings.makePrivate(STRANGER, outingId)).toEqual(
            refusal(
                404,
                OutingsExceptionCodeEnum.OUTING_NOT_FOUND,
                'Outing not found',
            ),
        );
    });

    it('answers 409 for a done date, which stays shared (R13)', async () => {
        await outings.markDone(PARTNER_B, outingId);
        expect(await outings.makePrivate(PARTNER_A, outingId)).toEqual(
            refusal(
                409,
                OutingsExceptionCodeEnum.OUTING_STATUS_INVALID,
                'The outing is not in the status this action needs',
            ),
        );
    });
});
