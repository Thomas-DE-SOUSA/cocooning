import { WishlistTestApp } from './wishlist-test-app';
import {
    CLOTHES,
    NOW,
    PARTNER_A,
    PARTNER_B,
    STRANGER,
} from './wishlist-test-data';

describe('Feature: the wish labels of the couple (R6)', () => {
    const wishlist = new WishlistTestApp();

    beforeAll(() => wishlist.start());
    afterAll(() => wishlist.stop());
    beforeEach(() => wishlist.reset());

    it('answers 200 with the same labels to both partners, in creation order', async () => {
        const clothes = await wishlist.createdLabelId(PARTNER_A);
        wishlist.clock.advanceBy(60_000);
        const deco = await wishlist.createdLabelId(PARTNER_B, {
            name: 'Déco',
            color: 'OCHRE',
        });
        const expected = {
            status: 200,
            body: {
                items: [
                    {
                        wishLabelId: clothes,
                        ...CLOTHES,
                        updatedAt: NOW.toISOString(),
                    },
                    {
                        wishLabelId: deco,
                        name: 'Déco',
                        color: 'OCHRE',
                        updatedAt: wishlist.clock.now().toISOString(),
                    },
                ],
            },
        };
        expect(await wishlist.listLabels(PARTNER_A)).toEqual(expected);
        expect(await wishlist.listLabels(PARTNER_B)).toEqual(expected);
    });

    it('gives another couple none of them (core.md rule 27)', async () => {
        await wishlist.createdLabelId(PARTNER_A);
        expect(await wishlist.listLabels(STRANGER)).toEqual({
            status: 200,
            body: { items: [] },
        });
    });
});
