import { BOOK, WATCH } from './gift-idea-test-data';
import { WishlistTestApp } from './wishlist-test-app';
import {
    PARTNER_A,
    PARTNER_B,
    STRANGER,
    sneakersOfA,
} from './wishlist-test-data';

describe('Feature: « Mes idées » (R13)', () => {
    const wishlist = new WishlistTestApp();

    beforeAll(() => wishlist.start());
    afterAll(() => wishlist.stop());
    beforeEach(() => wishlist.reset());

    const titlesOf = async (userId: string) =>
        (
            (await wishlist.listIdeas(userId)).body as {
                items: { title: string }[];
            }
        ).items.map(({ title }) => title);

    it('answers 200 with the ideas not planned first, then by level, the newest first', async () => {
        const planned = await wishlist.createdIdeaId(PARTNER_A, {
            ...WATCH,
            title: 'Prévue',
        });
        await wishlist.planIdea(PARTNER_A, planned);
        await wishlist.createIdea(PARTNER_A, { ...BOOK, title: 'Ancienne' });
        wishlist.clock.advanceBy(60_000);
        await wishlist.createIdea(PARTNER_A, { ...BOOK, title: 'Récente' });
        await wishlist.createIdea(PARTNER_A, WATCH);
        expect(await titlesOf(PARTNER_A)).toEqual([
            'Montre',
            'Récente',
            'Ancienne',
            'Prévue',
        ]);
    });

    it('gives each partner their own ideas only, and another couple none (R13)', async () => {
        await wishlist.createIdea(PARTNER_A, { ...BOOK, title: 'Pour B' });
        await wishlist.createIdea(PARTNER_B, { ...BOOK, title: 'Pour A' });
        expect(await titlesOf(PARTNER_A)).toEqual(['Pour B']);
        expect(await titlesOf(PARTNER_B)).toEqual(['Pour A']);
        expect(await titlesOf(STRANGER)).toEqual([]);
    });

    it('never mixes an idea into the wishes of its author, of the partner or into « À offrir »', async () => {
        const wishId = await wishlist.createdId(PARTNER_A);
        await wishlist.createIdea(PARTNER_A);
        await wishlist.createIdea(PARTNER_B);
        expect((await wishlist.listMine(PARTNER_A)).body).toEqual({
            items: [sneakersOfA(wishId)],
        });
        expect((await wishlist.listPartner(PARTNER_B)).body).toMatchObject({
            items: [{ wishId }],
        });
        expect((await wishlist.listClaims(PARTNER_B)).body).toEqual({
            items: [],
        });
    });
});
