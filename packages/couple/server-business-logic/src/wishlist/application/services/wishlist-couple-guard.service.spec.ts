import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { WishId } from '../../domain/value-objects/wish-id.vo';
import { WishlistTestContext } from '../../__tests__/fixtures/wishlist-test.context';
import {
    COUPLE_ID,
    PARTNER_A,
    PARTNER_B,
} from '../../__tests__/fixtures/wishlist-test.data';

describe('Feature: the couple of the wishlist (decision 0041)', () => {
    let ctx: WishlistTestContext;

    beforeEach(() => {
        ctx = new WishlistTestContext();
    });
    afterEach(() => WishId.resetForTests());

    it('gives the execution context of a partner of a formed couple', async () => {
        ctx.pairedCoupleProvider.givenPairedCouple(COUPLE_ID, [
            PARTNER_A,
            PARTNER_B,
        ]);
        await expect(
            ctx
                .wishlistCoupleGuardService()
                .resolveExecutionContext({ userId: PARTNER_B }),
        ).resolves.toEqual({ coupleId: COUPLE_ID, userId: PARTNER_B });
    });

    it('refuses a partner without a formed couple (decision 0041)', async () => {
        await expect(
            ctx
                .wishlistCoupleGuardService()
                .resolveExecutionContext({ userId: PARTNER_A }),
        ).rejects.toMatchObject({
            code: WishlistExceptionCodeEnum.WISH_COUPLE_NOT_PAIRED,
        });
    });
});
