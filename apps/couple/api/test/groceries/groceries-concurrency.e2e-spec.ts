import { GroceriesTestApp } from './groceries-test-app';
import { MINE, PARTNER, PARTNER_A, PARTNER_B } from './groceries-test-data';

describe('Feature: two partners at the same instant (R6, R9, R10)', () => {
    const groceries = new GroceriesTestApp();
    let conserves: string;

    beforeAll(() => groceries.start());
    afterAll(() => groceries.stop());
    beforeEach(async () => {
        await groceries.reset();
        conserves = await groceries.aisleId(PARTNER_A, 'Conserves');
    });

    it('R10: both mark the same product missing in the same home at once, one row stays and both get 204', async () => {
        const tuna = await groceries.productId(PARTNER_A, {
            name: 'Thon',
            aisleId: conserves,
            missingIn: null,
        });
        const answers = await Promise.all([
            groceries.mark(PARTNER_A, MINE, tuna),
            groceries.mark(PARTNER_B, PARTNER, tuna),
        ]);
        expect(answers.map(({ status }) => status)).toEqual([204, 204]);
        await expect(
            groceries.prisma.current.groceryMissingProduct.count(),
        ).resolves.toBe(1);
    });

    it('R6: both create the same product at once, the unique reduced name keeps one', async () => {
        const answers = await Promise.all(
            [PARTNER_A, PARTNER_B].map((userId) =>
                groceries.createProduct(userId, {
                    name: 'Maïs',
                    aisleId: conserves,
                    missingIn: MINE,
                }),
            ),
        );
        expect(answers.map(({ status }) => status).sort()).toEqual([201, 409]);
        expect(
            answers.find(({ status }) => status === 409)?.body,
        ).toMatchObject({ code: 'GROCERY_PRODUCT_NAME_TAKEN' });
        await expect(
            groceries.prisma.current.groceryProduct.count(),
        ).resolves.toBe(1);
    });

    it('R9: both phones ask for the starter set at once, the couple has it once', async () => {
        await groceries.deleteAisle(PARTNER_A, conserves);
        const answers = await Promise.all([
            groceries.createStarterAisles(PARTNER_A),
            groceries.createStarterAisles(PARTNER_B),
        ]);
        expect(answers.map(({ status }) => status)).toContain(200);
        await expect(
            groceries.prisma.current.groceryAisle.count(),
        ).resolves.toBe(10);
        await expect(
            groceries.prisma.current.groceryProduct.count(),
        ).resolves.toBe(79);
    });
});
