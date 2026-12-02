import { WishlistTestApp } from './wishlist-test-app';
import {
    PARTNER_A,
    PARTNER_B,
    SCARF,
    SNEAKERS,
    STRANGER,
} from './wishlist-test-data';

describe('Feature: « À offrir » (R8, R10)', () => {
    const wishlist = new WishlistTestApp();

    beforeAll(() => wishlist.start());
    afterAll(() => wishlist.stop());
    beforeEach(() => wishlist.reset());

    it('answers 200 with the wishes the reader claimed, set aside ones greyed', async () => {
        const scarf = await wishlist.createdId(PARTNER_A, SCARF);
        const sneakers = await wishlist.createdId(PARTNER_A, SNEAKERS);
        await wishlist.createdId(PARTNER_A, { ...SCARF, title: 'Libre' });
        await wishlist.claim(PARTNER_B, scarf);
        await wishlist.claim(PARTNER_B, sneakers);
        await wishlist.markPurchased(PARTNER_B, sneakers, true);
        await wishlist.setAside(PARTNER_A, scarf);
        const response = await wishlist.listClaims(PARTNER_B);
        expect(response).toMatchObject({
            status: 200,
            body: {
                items: [
                    {
                        wishId: sneakers,
                        priceCents: 12_990,
                        link: SNEAKERS.link,
                        status: 'AVAILABLE',
                        claimedByMe: true,
                        purchased: true,
                    },
                    {
                        wishId: scarf,
                        status: 'SET_ASIDE',
                        claimedByMe: true,
                        purchased: false,
                    },
                ],
            },
        });
        expect((response.body as { items: unknown[] }).items).toHaveLength(2);
    });

    it('is empty for the author and for another couple (R7, core.md rule 27)', async () => {
        const wishId = await wishlist.createdId(PARTNER_A);
        await wishlist.claim(PARTNER_B, wishId);
        const empty = { status: 200, body: { items: [] } };
        expect(await wishlist.listClaims(PARTNER_A)).toEqual(empty);
        expect(await wishlist.listClaims(STRANGER)).toEqual(empty);
    });
});
