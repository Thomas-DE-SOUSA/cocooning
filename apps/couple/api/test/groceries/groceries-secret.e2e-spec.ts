import { GroceriesTestApp } from './groceries-test-app';
import {
    HOME,
    MINE,
    PARTNER_A,
    PARTNER_B,
    missingNamesOf,
} from './groceries-test-data';

describe('Feature: « Chez moi » is mine alone (R1)', () => {
    const groceries = new GroceriesTestApp();
    let deo: string;

    beforeAll(() => groceries.start());
    afterAll(() => groceries.stop());
    beforeEach(async () => {
        await groceries.reset();
        const hygiene = await groceries.aisleId(PARTNER_A, 'Hygiène');
        deo = await groceries.productId(PARTNER_B, {
            name: 'Déodorant',
            aisleId: hygiene,
            missingIn: MINE,
        });
    });

    it('the other partner never sees what is missing in my « Chez moi », in his list or in his counts', async () => {
        expect(missingNamesOf(await groceries.list(PARTNER_B, MINE))).toEqual([
            'Déodorant',
        ]);
        expect(missingNamesOf(await groceries.list(PARTNER_A, MINE))).toEqual(
            [],
        );
        expect(missingNamesOf(await groceries.list(PARTNER_A, HOME))).toEqual(
            [],
        );
        await expect(groceries.summary(PARTNER_A)).resolves.toMatchObject({
            body: { items: [{ missingCount: 0 }, { missingCount: 0 }] },
        });
    });

    it('R5: the product is common, so the other partner sees it, « on l’a » in his own lists', async () => {
        const list = await groceries.list(PARTNER_A, MINE);
        expect(JSON.stringify(list.body)).toContain('Déodorant');
    });

    it('my « Chez moi » gestures never touch the other’s: his « on l’a » leaves mine missing', async () => {
        await groceries.unmark(PARTNER_A, MINE, deo);
        await groceries.mark(PARTNER_A, MINE, deo);
        await groceries.unmark(PARTNER_A, MINE, deo);
        expect(missingNamesOf(await groceries.list(PARTNER_B, MINE))).toEqual([
            'Déodorant',
        ]);
    });
});
