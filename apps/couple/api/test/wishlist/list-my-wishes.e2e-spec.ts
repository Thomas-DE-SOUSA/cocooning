import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { WishlistTestApp } from './wishlist-test-app';
import {
    ALONE,
    PARTNER_A,
    PARTNER_B,
    SCARF,
    SNEAKERS,
    STRANGER,
    refusal,
    sneakersOfA,
} from './wishlist-test-data';

describe('Feature: « Mes envies » (R1, R4)', () => {
    const wishlist = new WishlistTestApp();

    beforeAll(() => wishlist.start());
    afterAll(() => wishlist.stop());
    beforeEach(() => wishlist.reset());

    it('answers 200 with the reader’s wishes, coups de cœur first, then the newest first', async () => {
        await wishlist.createdId(PARTNER_A, { ...SCARF, title: 'Ancienne' });
        wishlist.clock.advanceBy(60_000);
        const newest = await wishlist.createdId(PARTNER_A, {
            ...SCARF,
            title: 'Récente',
        });
        const loved = await wishlist.createdId(PARTNER_A, SNEAKERS);
        await wishlist.createdId(PARTNER_B, { ...SCARF, title: 'De B' });
        const response = await wishlist.listMine(PARTNER_A);
        expect(response.status).toBe(200);
        expect(response.body).toMatchObject({
            items: [
                {
                    ...sneakersOfA(loved),
                    updatedAt: wishlist.clock.now().toISOString(),
                },
                { wishId: newest, title: 'Récente' },
                { title: 'Ancienne' },
            ],
        });
        expect((response.body as { items: unknown[] }).items).toHaveLength(3);
    });

    it('gives another couple an empty list (core.md rule 27)', async () => {
        await wishlist.createdId(PARTNER_A);
        expect(await wishlist.listMine(STRANGER)).toEqual({
            status: 200,
            body: { items: [] },
        });
    });

    it('answers 404 to a partner without a formed couple', async () => {
        expect(await wishlist.listMine(ALONE)).toEqual(
            refusal(
                404,
                WishlistExceptionCodeEnum.WISH_COUPLE_NOT_PAIRED,
                'The wishlist needs a formed couple',
            ),
        );
    });

    it('answers 401 without a session', async () => {
        const response = await wishlist
            .unauthenticated()
            .get(ApiRouterEnum.WISH_LIST_MINE);
        expect(response.status).toBe(401);
    });
});
