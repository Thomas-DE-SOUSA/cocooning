import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { GroceriesTestApp } from './groceries-test-app';
import {
    ALONE,
    HOME,
    MINE,
    NOW,
    PARTNER_A,
    PARTNER_B,
    STRANGER,
    UNKNOWN_ID,
    listOf,
    missingNamesOf,
    refusal,
} from './groceries-test-data';

describe('Feature: the grocery lists and « il manque » (R1 to R3)', () => {
    const groceries = new GroceriesTestApp();
    let conserves: string;
    let tuna: string;
    let corn: string;

    beforeAll(() => groceries.start());
    afterAll(() => groceries.stop());
    beforeEach(async () => {
        await groceries.reset();
        conserves = await groceries.aisleId(PARTNER_A, 'Conserves');
        tuna = await groceries.productId(PARTNER_A, {
            name: 'Thon en boîte',
            aisleId: conserves,
            missingIn: null,
        });
        corn = await groceries.productId(PARTNER_B, {
            name: 'Maïs',
            aisleId: conserves,
            missingIn: null,
        });
    });

    it('answers 200 with every product of the couple by aisle, all « on l’a » at first', async () => {
        await expect(groceries.list(PARTNER_B, HOME)).resolves.toEqual({
            status: 200,
            body: {
                kind: HOME,
                missingCount: 0,
                aisles: [
                    {
                        aisleId: conserves,
                        name: 'Conserves',
                        missingCount: 0,
                        products: [
                            {
                                productId: corn,
                                name: 'Maïs',
                                missing: false,
                                markedBy: null,
                                markedAt: null,
                            },
                            {
                                productId: tuna,
                                name: 'Thon en boîte',
                                missing: false,
                                markedBy: null,
                                markedAt: null,
                            },
                        ],
                    },
                ],
            },
        });
    });

    it('R2: marks a product missing with 204, twice as once, says who and when, and « on l’a » takes it back', async () => {
        await expect(groceries.mark(PARTNER_B, HOME, tuna)).resolves.toEqual({
            status: 204,
            body: null,
        });
        await expect(groceries.mark(PARTNER_A, HOME, tuna)).resolves.toEqual({
            status: 204,
            body: null,
        });
        const list = listOf(await groceries.list(PARTNER_A, HOME));
        expect(list.missingCount).toBe(1);
        expect(list.aisles[0]?.products[1]).toEqual({
            productId: tuna,
            name: 'Thon en boîte',
            missing: true,
            markedBy: PARTNER_B,
            markedAt: NOW.toISOString(),
        });
        await expect(groceries.unmark(PARTNER_A, HOME, tuna)).resolves.toEqual({
            status: 204,
            body: null,
        });
        await expect(groceries.unmark(PARTNER_A, HOME, tuna)).resolves.toEqual({
            status: 204,
            body: null,
        });
        expect(missingNamesOf(await groceries.list(PARTNER_B, HOME))).toEqual(
            [],
        );
    });

    it('R2: what is missing at home says nothing of « Chez moi », and the two counts of the tab say each', async () => {
        await groceries.mark(PARTNER_A, HOME, tuna);
        await groceries.mark(PARTNER_A, MINE, corn);
        await groceries.mark(PARTNER_A, MINE, tuna);
        await groceries.mark(PARTNER_B, MINE, corn);
        expect(missingNamesOf(await groceries.list(PARTNER_A, MINE))).toEqual([
            'Maïs',
            'Thon en boîte',
        ]);
        await expect(groceries.summary(PARTNER_A)).resolves.toEqual({
            status: 200,
            body: {
                items: [
                    { kind: HOME, missingCount: 1 },
                    { kind: MINE, missingCount: 2 },
                ],
            },
        });
        await expect(groceries.summary(PARTNER_B)).resolves.toMatchObject({
            body: { items: [{ missingCount: 1 }, { missingCount: 1 }] },
        });
    });

    it('answers 404 to a product unknown or of another couple, and to the other couple’s lists nothing of ours', async () => {
        const notFound = refusal(
            404,
            'GROCERY_PRODUCT_NOT_FOUND',
            'Grocery product not found',
        );
        await expect(
            groceries.mark(PARTNER_A, HOME, UNKNOWN_ID),
        ).resolves.toEqual(notFound);
        await expect(groceries.mark(STRANGER, HOME, tuna)).resolves.toEqual(
            notFound,
        );
        await expect(groceries.unmark(STRANGER, MINE, tuna)).resolves.toEqual(
            notFound,
        );
        await expect(groceries.list(STRANGER, HOME)).resolves.toEqual({
            status: 200,
            body: { kind: HOME, missingCount: 0, aisles: [] },
        });
    });

    it('answers 422 to an unknown list or a product that is not an identifier', async () => {
        await expect(
            groceries.list(PARTNER_A, 'THEIRS'),
        ).resolves.toMatchObject({ status: 422 });
        await expect(
            groceries.mark(PARTNER_A, HOME, 'thon'),
        ).resolves.toMatchObject({ status: 422 });
    });

    it('answers 404 to a partner without a formed couple, and 401 without a session', async () => {
        await expect(groceries.summary(ALONE)).resolves.toEqual(
            refusal(
                404,
                'GROCERY_COUPLE_NOT_PAIRED',
                'The groceries need a formed couple',
            ),
        );
        await expect(
            groceries.unauthenticated().get(ApiRouterEnum.GROCERY_LIST_SUMMARY),
        ).resolves.toMatchObject({ status: 401 });
    });
});
