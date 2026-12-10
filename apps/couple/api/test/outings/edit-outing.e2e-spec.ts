import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { readOutingEvents } from '@cocooning/couple-e2e-shared/fixtures';
import { OutingEditedEvent } from '@cocooning/couple-server-business-logic/outings';
import { OutingsTestApp } from './outings-test-app';
import {
    COUPLE_ID,
    PARTNER_A,
    PARTNER_B,
    STRANGER,
    aWalk,
    daMimmo,
    outingOf,
    refusal,
} from './outings-test-data';

describe('Feature: a partner edits a date (R1, R10)', () => {
    const outings = new OutingsTestApp();
    let labels: Record<string, string>;

    beforeAll(() => outings.start());
    afterAll(() => outings.stop());
    beforeEach(async () => {
        await outings.reset();
        labels = await outings.starterLabelIds(PARTNER_A);
    });

    it('lets the partner edit a shared date: 200, the area computed again, an outbox row', async () => {
        const outingId = await outings.createdId(
            PARTNER_A,
            aWalk(labels['Balade'] ?? ''),
        );
        const response = await outings.edit(PARTNER_B, outingId, {
            ...daMimmo(labels['Restaurant'] ?? ''),
            address: 'Rue de la Paix, 92100 Boulogne',
        });
        expect(response.status).toBe(200);
        expect(outingOf(response)).toMatchObject({
            name: 'Da Mimmo',
            isOwner: false,
            area: { kind: 'AROUND_PARIS', district: null },
        });
        const events = await readOutingEvents(outings.prisma, outingId);
        expect(events[1]).toEqual({
            eventName: OutingEditedEvent.EVENT_NAME,
            coupleId: COUPLE_ID,
            aggregateId: outingId,
            userId: PARTNER_B,
            version: 2,
            published: false,
            eventData: { visibility: 'SHARED', title: 'Da Mimmo' },
        });
    });

    it('answers 404 to the partner for a private date, and to another couple', async () => {
        const body = aWalk(labels['Balade'] ?? '');
        const secret = await outings.createdId(PARTNER_A, body, 'PRIVATE');
        const notFound = refusal(
            404,
            OutingsExceptionCodeEnum.OUTING_NOT_FOUND,
            'Outing not found',
        );
        expect(await outings.edit(PARTNER_B, secret, body)).toEqual(notFound);
        expect(await outings.edit(STRANGER, secret, body)).toEqual(notFound);
        expect((await outings.edit(PARTNER_A, secret, body)).status).toBe(200);
    });

    it('refuses an invalid link with 422', async () => {
        const body = aWalk(labels['Balade'] ?? '');
        const outingId = await outings.createdId(PARTNER_A, body);
        expect(
            await outings.edit(PARTNER_A, outingId, {
                ...body,
                link: 'javascript:alert(1)',
            }),
        ).toEqual(
            refusal(
                422,
                OutingsExceptionCodeEnum.OUTING_LINK_INVALID,
                'Invalid outing link',
                { max: 2000 },
            ),
        );
    });
});
