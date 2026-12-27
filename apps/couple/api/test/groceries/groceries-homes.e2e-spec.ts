import { readGroceryEvents } from '@cocooning/couple-e2e-shared/fixtures';
import {
    GroceryProductCreatedEvent,
    GroceryProductMarkedMissingEvent,
    GroceryProductUnmarkedMissingEvent,
} from '@cocooning/couple-server-business-logic/groceries';
import { GroceriesTestApp } from './groceries-test-app';
import {
    MINE,
    PARTNER,
    PARTNER_A,
    PARTNER_B,
    listOf,
    missingNamesOf,
} from './groceries-test-data';

describe('Feature: the two homes, open to both partners (R1, decisions 0086, 0087)', () => {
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

    const eventNamesOf = async (productId: string) =>
        (await readGroceryEvents(groceries.prisma, productId)).map(
            ({ eventName }) => eventName,
        );

    it('the other partner reads my « Chez moi » as his « Chez mon âme sœur », and counts it second', async () => {
        expect(missingNamesOf(await groceries.list(PARTNER_B, MINE))).toEqual([
            'Déodorant',
        ]);
        expect(
            missingNamesOf(await groceries.list(PARTNER_A, PARTNER)),
        ).toEqual(['Déodorant']);
        expect(missingNamesOf(await groceries.list(PARTNER_A, MINE))).toEqual(
            [],
        );
        await expect(groceries.summary(PARTNER_A)).resolves.toEqual({
            status: 200,
            body: {
                items: [
                    { kind: MINE, missingCount: 0 },
                    { kind: PARTNER, missingCount: 1 },
                ],
            },
        });
    });

    it('a partner marks the other home, and its partner sees it in his « Chez moi », with who marked it', async () => {
        await groceries.unmark(PARTNER_A, PARTNER, deo);
        expect(missingNamesOf(await groceries.list(PARTNER_B, MINE))).toEqual(
            [],
        );
        await groceries.mark(PARTNER_A, PARTNER, deo);
        const products = listOf(
            await groceries.list(PARTNER_B, MINE),
        ).aisles.flatMap((aisle) => aisle.products);
        expect(products).toEqual([
            expect.objectContaining({
                productId: deo,
                missing: true,
                markedBy: PARTNER_A,
            }),
        ]);
    });

    it('R2: a gesture in my own home never touches the other: my « on l’a » leaves his home missing', async () => {
        await groceries.mark(PARTNER_A, MINE, deo);
        await groceries.unmark(PARTNER_A, MINE, deo);
        expect(missingNamesOf(await groceries.list(PARTNER_B, MINE))).toEqual([
            'Déodorant',
        ]);
    });

    it('R13 of messaging: marking my own home writes no grocery event, marking the other home writes one', async () => {
        await groceries.mark(PARTNER_A, MINE, deo);
        await groceries.unmark(PARTNER_A, MINE, deo);
        expect(await eventNamesOf(deo)).toEqual([
            GroceryProductCreatedEvent.EVENT_NAME,
        ]);
        await groceries.unmark(PARTNER_A, PARTNER, deo);
        await groceries.mark(PARTNER_A, PARTNER, deo);
        expect(await eventNamesOf(deo)).toEqual([
            GroceryProductCreatedEvent.EVENT_NAME,
            GroceryProductUnmarkedMissingEvent.EVENT_NAME,
            GroceryProductMarkedMissingEvent.EVENT_NAME,
        ]);
    });
});
