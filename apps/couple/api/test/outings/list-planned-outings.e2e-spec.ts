import { OutingsTestApp } from './outings-test-app';
import {
    MILLISECONDS_PER_MINUTE,
    PARTNER_A,
    PARTNER_B,
    STRANGER,
    aWalk,
    itemsOf,
} from './outings-test-data';

describe('Feature: the dates to do (R1)', () => {
    const outings = new OutingsTestApp();

    beforeAll(() => outings.start());
    afterAll(() => outings.stop());
    beforeEach(() => outings.reset());

    const named = (labelId: string, name: string) => ({
        ...aWalk(labelId),
        name,
    });

    it('gives each partner the shared dates and their own private ones, the newest first, without the done ones', async () => {
        const label =
            (await outings.starterLabelIds(PARTNER_A))['Balade'] ?? '';
        await outings.create(PARTNER_A, named(label, 'Ancien'));
        outings.clock.advanceBy(MILLISECONDS_PER_MINUTE);
        await outings.create(PARTNER_A, named(label, 'Secret de A'), 'PRIVATE');
        await outings.create(PARTNER_B, named(label, 'Secret de B'), 'PRIVATE');
        const done = await outings.createdId(PARTNER_B, named(label, 'Fait'));
        await outings.markDone(PARTNER_B, done);
        outings.clock.advanceBy(MILLISECONDS_PER_MINUTE);
        await outings.create(PARTNER_B, named(label, 'Récent'));
        const namesOf = async (userId: string) => {
            const response = await outings.listPlanned(userId);
            expect(response.status).toBe(200);
            return itemsOf(response).map(({ name }) => name);
        };
        expect(await namesOf(PARTNER_A)).toEqual([
            'Récent',
            'Secret de A',
            'Ancien',
        ]);
        expect(await namesOf(PARTNER_B)).toEqual([
            'Récent',
            'Secret de B',
            'Ancien',
        ]);
        expect(await namesOf(STRANGER)).toEqual([]);
    });
});
