import { WishlistTestApp } from './wishlist-test-app';
import { PARTNER_A, PARTNER_B, SCARF, STRANGER } from './wishlist-test-data';

describe('Feature: « Ses envies » (R1, R7, R9)', () => {
    const wishlist = new WishlistTestApp();

    beforeAll(() => wishlist.start());
    afterAll(() => wishlist.stop());
    beforeEach(() => wishlist.reset());

    it('answers 200 with the partner’s wishes, set aside ones included, telling which ones the reader claimed', async () => {
        const claimed = await wishlist.createdId(PARTNER_A, {
            ...SCARF,
            title: 'Prise',
        });
        const setAside = await wishlist.createdId(PARTNER_A, {
            ...SCARF,
            title: 'De côté',
        });
        await wishlist.createdId(PARTNER_B, { ...SCARF, title: 'De B' });
        await wishlist.claim(PARTNER_B, claimed);
        await wishlist.setAside(PARTNER_A, setAside);
        const response = await wishlist.listPartner(PARTNER_B);
        expect(response).toMatchObject({
            status: 200,
            body: {
                items: [
                    {
                        wishId: setAside,
                        isOwner: false,
                        status: 'SET_ASIDE',
                        claimedByMe: false,
                    },
                    {
                        wishId: claimed,
                        isOwner: false,
                        status: 'AVAILABLE',
                        claimedByMe: true,
                    },
                ],
            },
        });
        expect((response.body as { items: unknown[] }).items).toHaveLength(2);
    });

    it('gives another couple none of them (core.md rule 27)', async () => {
        await wishlist.createdId(PARTNER_A);
        expect(await wishlist.listPartner(STRANGER)).toEqual({
            status: 200,
            body: { items: [] },
        });
    });
});
