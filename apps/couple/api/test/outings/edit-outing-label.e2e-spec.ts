import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { readOutingEvents } from '@cocooning/couple-e2e-shared/fixtures';
import { OutingLabelEditedEvent } from '@cocooning/couple-server-business-logic/outings';
import { OutingsTestApp } from './outings-test-app';
import {
    COUPLE_ID,
    NOW,
    PARTNER_A,
    PARTNER_B,
    STRANGER,
    refusal,
} from './outings-test-data';

describe('Feature: a partner edits a date label (R7)', () => {
    const outings = new OutingsTestApp();
    let restaurant: string;

    beforeAll(() => outings.start());
    afterAll(() => outings.stop());
    beforeEach(async () => {
        await outings.reset();
        restaurant =
            (await outings.starterLabelIds(PARTNER_A))['Restaurant'] ?? '';
    });

    it('renames and recolours the Restaurant, which keeps its kind: 200 and an outbox row', async () => {
        expect(
            await outings.editLabel(PARTNER_B, restaurant, {
                name: 'Restos',
                color: 'TERRACOTTA',
            }),
        ).toEqual({
            status: 200,
            body: {
                outingLabelId: restaurant,
                name: 'Restos',
                color: 'TERRACOTTA',
                kind: 'RESTAURANT',
                updatedAt: NOW.toISOString(),
            },
        });
        const events = await readOutingEvents(outings.prisma, restaurant);
        expect(events[1]).toEqual({
            eventName: OutingLabelEditedEvent.EVENT_NAME,
            coupleId: COUPLE_ID,
            aggregateId: restaurant,
            userId: PARTNER_B,
            version: 2,
            published: false,
            eventData: { color: 'TERRACOTTA' },
        });
    });

    it('answers 404 to another couple', async () => {
        expect(
            await outings.editLabel(STRANGER, restaurant, {
                name: 'Restos',
                color: 'ROSE',
            }),
        ).toEqual(
            refusal(
                404,
                OutingsExceptionCodeEnum.OUTING_LABEL_NOT_FOUND,
                'Outing label not found',
            ),
        );
    });
});
