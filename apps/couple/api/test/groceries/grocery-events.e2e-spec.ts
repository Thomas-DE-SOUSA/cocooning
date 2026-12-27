import { readGroceryEvents } from '@cocooning/couple-e2e-shared/fixtures';
import {
    GroceryAisleCreatedEvent,
    GroceryAislesReorderedEvent,
    GroceryProductCreatedEvent,
    GroceryProductMarkedMissingEvent,
    GroceryProductUnmarkedMissingEvent,
} from '@cocooning/couple-server-business-logic/groceries';
import { GroceriesTestApp } from './groceries-test-app';
import {
    COUPLE_ID,
    MINE,
    PARTNER,
    PARTNER_A,
    PARTNER_B,
} from './groceries-test-data';

// Decision 0081: what the groceries write in grocery_event, in the transaction of the gesture, for the relay.
describe('Feature: the gestures on the groceries, written for the other partner', () => {
    const groceries = new GroceriesTestApp();
    let conserves: string;
    let tuna: string;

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
    });

    const rowOf = (
        eventName: string,
        aggregateId: string,
        version: number,
        eventData: unknown,
    ) => ({
        eventName,
        coupleId: COUPLE_ID,
        aggregateId,
        userId: PARTNER_B,
        version,
        published: false,
        eventData,
    });
    const TUNA = { title: 'Thon en boîte' };

    it('writes « il manque » then « on l’a » in the home of the other partner once each, never again for nothing changed', async () => {
        await groceries.mark(PARTNER_B, PARTNER, tuna);
        await groceries.mark(PARTNER_B, PARTNER, tuna);
        await groceries.unmark(PARTNER_B, PARTNER, tuna);
        await groceries.unmark(PARTNER_B, PARTNER, tuna);
        const events = await readGroceryEvents(groceries.prisma, tuna);
        expect(events.slice(1)).toEqual([
            rowOf(GroceryProductMarkedMissingEvent.EVENT_NAME, tuna, 2, TUNA),
            rowOf(GroceryProductUnmarkedMissingEvent.EVENT_NAME, tuna, 3, TUNA),
        ]);
    });

    it('writes nothing of a gesture in my own home (R13 of messaging, decision 0087)', async () => {
        await groceries.mark(PARTNER_B, MINE, tuna);
        await groceries.unmark(PARTNER_B, MINE, tuna);
        const razor = await groceries.productId(PARTNER_B, {
            name: 'Rasoirs',
            aisleId: conserves,
            missingIn: MINE,
        });
        expect(await readGroceryEvents(groceries.prisma, tuna)).toHaveLength(1);
        expect(await readGroceryEvents(groceries.prisma, razor)).toEqual([
            rowOf(GroceryProductCreatedEvent.EVENT_NAME, razor, 1, {
                title: 'Rasoirs',
                missingAtHome: false,
            }),
        ]);
    });

    it('writes a new product missing in the home of the other partner, an aisle added and the order of the aisles', async () => {
        const milk = await groceries.productId(PARTNER_B, {
            name: 'Lait',
            aisleId: conserves,
            missingIn: PARTNER,
        });
        const baby = await groceries.aisleId(PARTNER_B, 'Bébé');
        await groceries.reorderAisles(PARTNER_B, [baby, conserves]);
        expect(await readGroceryEvents(groceries.prisma, milk)).toEqual([
            rowOf(GroceryProductCreatedEvent.EVENT_NAME, milk, 1, {
                title: 'Lait',
                missingAtHome: true,
            }),
        ]);
        expect(await readGroceryEvents(groceries.prisma, baby)).toEqual([
            rowOf(GroceryAisleCreatedEvent.EVENT_NAME, baby, 1, {
                title: 'Bébé',
            }),
        ]);
        expect(await readGroceryEvents(groceries.prisma, COUPLE_ID)).toEqual([
            rowOf(GroceryAislesReorderedEvent.EVENT_NAME, COUPLE_ID, 1, null),
        ]);
    });
});
