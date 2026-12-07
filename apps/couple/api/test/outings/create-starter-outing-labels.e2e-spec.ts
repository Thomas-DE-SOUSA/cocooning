import { readOutingEvents } from '@cocooning/couple-e2e-shared/fixtures';
import { OutingLabelCreatedEvent } from '@cocooning/couple-server-business-logic/outings';
import { OutingsTestApp } from './outings-test-app';
import { COUPLE_ID, PARTNER_A, PARTNER_B } from './outings-test-data';

const STARTER = [
    ['Restaurant', 'ROSE', 'RESTAURANT'],
    ['Bar', 'PLUM', 'CUSTOM'],
    ['Expo', 'SLATE', 'CUSTOM'],
    ['Voyage', 'MINT', 'CUSTOM'],
    ['Balade', 'SAGE', 'CUSTOM'],
];

type LabelItems = {
    items: {
        outingLabelId: string;
        name: string;
        color: string;
        kind: string;
    }[];
};

describe('Feature: the starter labels of a couple (R7, decision 0069)', () => {
    const outings = new OutingsTestApp();

    beforeAll(() => outings.start());
    afterAll(() => outings.stop());
    beforeEach(() => outings.reset());

    const rowsOf = (body: unknown) =>
        (body as LabelItems).items.map(({ name, color, kind }) => [
            name,
            color,
            kind,
        ]);

    it('answers 200 with the five labels, each with its outbox row, and nothing more the second time', async () => {
        const first = await outings.createStarterLabels(PARTNER_B);
        expect(first.status).toBe(200);
        expect(rowsOf(first.body)).toEqual(STARTER);
        const restaurant =
            (first.body as LabelItems).items[0]?.outingLabelId ?? '';
        expect(await readOutingEvents(outings.prisma, restaurant)).toEqual([
            {
                eventName: OutingLabelCreatedEvent.EVENT_NAME,
                coupleId: COUPLE_ID,
                aggregateId: restaurant,
                userId: PARTNER_B,
                version: 1,
                published: false,
                eventData: {
                    ownerId: PARTNER_B,
                    color: 'ROSE',
                    kind: 'RESTAURANT',
                },
            },
        ]);
        const second = await outings.createStarterLabels(PARTNER_A);
        expect(second).toEqual(first);
    });

    it('keeps one set when both partners ask at once: the other gets the labels or 409', async () => {
        const responses = await Promise.all([
            outings.createStarterLabels(PARTNER_A),
            outings.createStarterLabels(PARTNER_B),
        ]);
        expect(
            responses.every(({ status }) => status === 200 || status === 409),
        ).toBe(true);
        expect(
            await outings.prisma.current.outingLabel.count({
                where: { coupleId: COUPLE_ID },
            }),
        ).toBe(5);
    });
});
