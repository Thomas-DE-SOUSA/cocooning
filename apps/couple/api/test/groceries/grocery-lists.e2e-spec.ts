import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { GroceriesTestApp } from './groceries-test-app';
import {
    ALONE,
    MINE,
    PARTNER,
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
        await expect(groceries.list(PARTNER_B, MINE)).resolves.toEqual({
            status: 200,
            body: {
                kind: MINE,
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

    it('R1, R2: marks a product missing with 204, twice as once from either partner, says who and when, and « on l’a » takes it back', async () => {
        await expect(groceries.mark(PARTNER_B, MINE, tuna)).resolves.toEqual({
            status: 204,
            body: null,
        });
        await expect(groceries.mark(PARTNER_A, PARTNER, tuna)).resolves.toEqual(
            { status: 204, body: null },
        );
        const list = listOf(await groceries.list(PARTNER_A, PARTNER));
        expect(list.missingCount).toBe(1);
        expect(list.aisles[0]?.products[1]).toEqual({
            productId: tuna,
            name: 'Thon en boîte',
            missing: true,
            markedBy: PARTNER_B,
            markedAt: NOW.toISOString(),
        });
        await expect(
            groceries.unmark(PARTNER_A, PARTNER, tuna),
        ).resolves.toEqual({ status: 204, body: null });
        await expect(
            groceries.unmark(PARTNER_A, PARTNER, tuna),
        ).resolves.toEqual({ status: 204, body: null });
        expect(missingNamesOf(await groceries.list(PARTNER_B, MINE))).toEqual(
            [],
        );
    });

    it('R2: what is missing in one home says nothing of the other, and the two counts of the tab say mine then the other', async () => {
        await groceries.mark(PARTNER_A, PARTNER, tuna);
        await groceries.mark(PARTNER_A, MINE, corn);
        await groceries.mark(PARTNER_A, MINE, tuna);
        expect(missingNamesOf(await groceries.list(PARTNER_A, MINE))).toEqual([
            'Maïs',
            'Thon en boîte',
        ]);
        await expect(groceries.summary(PARTNER_A)).resolves.toEqual({
            status: 200,
            body: {
                items: [
                    { kind: MINE, missingCount: 2 },
                    { kind: PARTNER, missingCount: 1 },
                ],
            },
        });
        await expect(groceries.summary(PARTNER_B)).resolves.toEqual({
            status: 200,
            body: {
                items: [
                    { kind: MINE, missingCount: 1 },
                    { kind: PARTNER, missingCount: 2 },
                ],
            },
        });
    });

    it('answers 404 to a product unknown or of another couple, and to the other couple’s lists nothing of ours', async () => {
        const notFound = refusal(
            404,
            'GROCERY_PRODUCT_NOT_FOUND',
            'Grocery product not found',
        );
        await expect(
            groceries.mark(PARTNER_A, PARTNER, UNKNOWN_ID),
        ).resolves.toEqual(notFound);
        await expect(groceries.mark(STRANGER, PARTNER, tuna)).resolves.toEqual(
            notFound,
        );
        await expect(groceries.unmark(STRANGER, MINE, tuna)).resolves.toEqual(
            notFound,
        );
        await expect(groceries.list(STRANGER, MINE)).resolves.toEqual({
            status: 200,
            body: { kind: MINE, missingCount: 0, aisles: [] },
        });
    });

    it('answers 422 to an unknown list or a product that is not an identifier', async () => {
        await expect(
            groceries.list(PARTNER_A, 'THEIRS'),
        ).resolves.toMatchObject({ status: 422 });
        await expect(
            groceries.mark(PARTNER_A, PARTNER, 'thon'),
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
