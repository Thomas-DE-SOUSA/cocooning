import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { readOutingEvents } from '@cocooning/couple-e2e-shared/fixtures';
import { OutingSharedEvent } from '@cocooning/couple-server-business-logic/outings';
import { OutingsTestApp } from './outings-test-app';
import {
    COUPLE_ID,
    PARTNER_A,
    PARTNER_B,
    STRANGER,
    aWalk,
    outingOf,
    refusal,
} from './outings-test-data';

describe('Feature: the author shares a private date (R2)', () => {
    const outings = new OutingsTestApp();
    let secret: string;

    beforeAll(() => outings.start());
    afterAll(() => outings.stop());
    beforeEach(async () => {
        await outings.reset();
        const label = (await outings.starterLabelIds(PARTNER_A))['Bar'] ?? '';
        secret = await outings.createdId(PARTNER_A, aWalk(label), 'PRIVATE');
    });

    it('answers 200, the partner sees it now, and writes its outbox row', async () => {
        const response = await outings.share(PARTNER_A, secret);
        expect(response.status).toBe(200);
        expect(outingOf(response).visibility).toBe('SHARED');
        expect((await outings.get(PARTNER_B, secret)).status).toBe(200);
        const events = await readOutingEvents(outings.prisma, secret);
        expect(events[1]).toEqual({
            eventName: OutingSharedEvent.EVENT_NAME,
            coupleId: COUPLE_ID,
            aggregateId: secret,
            userId: PARTNER_A,
            version: 2,
            published: false,
            eventData: { visibility: 'SHARED', title: 'Canal Saint-Martin' },
        });
    });

    it('answers 404 to the partner, who cannot see it, and to another couple', async () => {
        const notFound = refusal(
            404,
            OutingsExceptionCodeEnum.OUTING_NOT_FOUND,
            'Outing not found',
        );
        expect(await outings.share(PARTNER_B, secret)).toEqual(notFound);
        expect(await outings.share(STRANGER, secret)).toEqual(notFound);
    });
});
