import { OutingsTestApp } from './outings-test-app';
import { NOW, PARTNER_A, PARTNER_B, STRANGER } from './outings-test-data';

describe('Feature: the date labels of the couple (R7)', () => {
    const outings = new OutingsTestApp();

    beforeAll(() => outings.start());
    afterAll(() => outings.stop());
    beforeEach(() => outings.reset());

    it('answers 200 with the live labels of the couple in creation order, to both partners only', async () => {
        await outings.createStarterLabels(PARTNER_A);
        outings.clock.advanceBy(60_000);
        const concert = await outings.createdLabelId(PARTNER_B);
        const response = await outings.listLabels(PARTNER_B);
        expect(response.status).toBe(200);
        const { items } = response.body as {
            items: { name: string; kind: string; outingLabelId: string }[];
        };
        expect(items.map(({ name, kind }) => [name, kind])).toEqual([
            ['Restaurant', 'RESTAURANT'],
            ['Bar', 'CUSTOM'],
            ['Expo', 'CUSTOM'],
            ['Voyage', 'CUSTOM'],
            ['Balade', 'CUSTOM'],
            ['Concert', 'CUSTOM'],
        ]);
        expect(items[5]).toEqual({
            outingLabelId: concert,
            name: 'Concert',
            color: 'OCHRE',
            kind: 'CUSTOM',
            updatedAt: new Date(NOW.getTime() + 60_000).toISOString(),
        });
        expect((await outings.listLabels(PARTNER_A)).body).toEqual(
            response.body,
        );
        expect(await outings.listLabels(STRANGER)).toEqual({
            status: 200,
            body: { items: [] },
        });
    });
});
