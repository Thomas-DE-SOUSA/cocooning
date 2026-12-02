import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { WishlistTestApp } from './wishlist-test-app';
import {
    PARTNER_A,
    PARTNER_B,
    STRANGER,
    UNKNOWN_WISH_ID,
    refusal,
    sneakersOfA,
} from './wishlist-test-data';

const NOT_FOUND = refusal(
    404,
    WishlistExceptionCodeEnum.WISH_NOT_FOUND,
    'Wish not found',
);

describe('Feature: one wish of the couple (R1, R7)', () => {
    const wishlist = new WishlistTestApp();

    beforeAll(() => wishlist.start());
    afterAll(() => wishlist.stop());
    beforeEach(() => wishlist.reset());

    it('answers 200 to the author and to the partner, who sees whether they claimed it', async () => {
        const wishId = await wishlist.createdId(PARTNER_A);
        await wishlist.claim(PARTNER_B, wishId);
        expect(await wishlist.get(PARTNER_A, wishId)).toEqual({
            status: 200,
            body: sneakersOfA(wishId),
        });
        expect(await wishlist.get(PARTNER_B, wishId)).toEqual({
            status: 200,
            body: { ...sneakersOfA(wishId), isOwner: false, claimedByMe: true },
        });
    });

    it('answers 404 to another couple and for an unknown wish', async () => {
        const wishId = await wishlist.createdId(PARTNER_A);
        expect(await wishlist.get(STRANGER, wishId)).toEqual(NOT_FOUND);
        expect(await wishlist.get(PARTNER_A, UNKNOWN_WISH_ID)).toEqual(
            NOT_FOUND,
        );
    });

    it('answers 422 to an identifier that is not a UUID', async () => {
        expect((await wishlist.get(PARTNER_A, 'scarf')).status).toBe(422);
    });
});
