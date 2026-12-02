import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { WishlistTestApp } from './wishlist-test-app';
import { PARTNER_A, PARTNER_B } from './wishlist-test-data';

describe('Feature: two « Je m’en occupe » at once (decision 0061)', () => {
    const wishlist = new WishlistTestApp();

    beforeAll(() => wishlist.start());
    afterAll(() => wishlist.stop());
    beforeEach(() => wishlist.reset());

    it('keeps one claim: the other answers 409 WISH_CLAIM_ALREADY_TAKEN', async () => {
        const wishId = await wishlist.createdId(PARTNER_A);
        const responses = await Promise.all([
            wishlist.claim(PARTNER_B, wishId),
            wishlist.claim(PARTNER_B, wishId),
        ]);
        expect(responses.map(({ status }) => status).sort()).toEqual([
            201, 409,
        ]);
        expect(
            responses.find(({ status }) => status === 409)?.body,
        ).toMatchObject({
            code: WishlistExceptionCodeEnum.WISH_CLAIM_ALREADY_TAKEN,
        });
        expect(
            await wishlist.prisma.current.wishClaim.count({
                where: { wishId },
            }),
        ).toBe(1);
    });
});
