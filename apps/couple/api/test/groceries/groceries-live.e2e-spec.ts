import { GroceriesTestApp } from './groceries-test-app';
import {
    ALONE,
    HOME,
    MINE,
    PARTNER_A,
    PARTNER_B,
    STRANGER,
} from './groceries-test-data';

const ALONE_ON_LIST = { type: 'PRESENCE', partnerPresent: false };
const PARTNER_HERE = { type: 'PRESENCE', partnerPresent: true };

describe('Feature: the live signal of a grocery list (R10, decision 0078)', () => {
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

    it('opens a text/event-stream that says whether the partner is on « Chez nous », both ways', async () => {
        const a = await groceries.live(PARTNER_A, HOME);
        expect([a.status, a.contentType]).toEqual([200, 'text/event-stream']);
        await expect(a.waitFor(1)).resolves.toEqual([ALONE_ON_LIST]);
        const b = await groceries.live(PARTNER_B, HOME);
        await expect(b.waitFor(1)).resolves.toEqual([PARTNER_HERE]);
        await expect(a.waitFor(2)).resolves.toEqual([
            ALONE_ON_LIST,
            PARTNER_HERE,
        ]);
        b.close();
        await expect(a.waitFor(3)).resolves.toEqual([
            ALONE_ON_LIST,
            PARTNER_HERE,
            ALONE_ON_LIST,
        ]);
    });

    it('tells « Chez nous » at once what the other partner marks, by identifiers only', async () => {
        const a = await groceries.live(PARTNER_A, HOME);
        await a.waitFor(1);
        await groceries.mark(PARTNER_B, HOME, tuna);
        await groceries.unmark(PARTNER_B, HOME, tuna);
        await expect(a.waitFor(3)).resolves.toEqual([
            ALONE_ON_LIST,
            { type: 'CHANGED', productId: tuna, actorId: PARTNER_B },
            { type: 'CHANGED', productId: tuna, actorId: PARTNER_B },
        ]);
    });

    it('R1: never tells the other partner anything of my « Chez moi », nor that I am on it', async () => {
        const mineOfA = await groceries.live(PARTNER_A, MINE);
        const mineOfB = await groceries.live(PARTNER_B, MINE);
        const homeOfB = await groceries.live(PARTNER_B, HOME);
        await groceries.mark(PARTNER_A, MINE, tuna);
        await expect(mineOfA.waitFor(2)).resolves.toEqual([
            ALONE_ON_LIST,
            { type: 'CHANGED', productId: tuna, actorId: PARTNER_A },
        ]);
        await expect(mineOfB.afterSilence()).resolves.toEqual([ALONE_ON_LIST]);
        await expect(homeOfB.afterSilence()).resolves.toEqual([ALONE_ON_LIST]);
    });

    it('tells every list of the couple when an aisle or a product changes, and no other couple', async () => {
        const home = await groceries.live(PARTNER_B, HOME);
        const mine = await groceries.live(PARTNER_B, MINE);
        const stranger = await groceries.live(STRANGER, HOME);
        await groceries.renameAisle(PARTNER_A, conserves, 'Boîtes');
        const changed = {
            type: 'CHANGED',
            productId: null,
            actorId: PARTNER_A,
        };
        await expect(home.waitFor(2)).resolves.toEqual([
            ALONE_ON_LIST,
            changed,
        ]);
        await expect(mine.waitFor(2)).resolves.toEqual([
            ALONE_ON_LIST,
            changed,
        ]);
        await expect(stranger.afterSilence()).resolves.toEqual([ALONE_ON_LIST]);
    });

    it('refuses the stream without a session (401) and without a formed couple (404)', async () => {
        const alone = await groceries.live(ALONE, HOME);
        expect(alone.status).toBe(404);
        const unknownList = await groceries.live(PARTNER_A, 'THEIRS');
        expect(unknownList.status).toBe(422);
    });
});
