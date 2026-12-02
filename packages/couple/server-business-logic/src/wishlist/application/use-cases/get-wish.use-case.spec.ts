import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { Wish } from '../../domain/models/wish.aggregate';
import { WishId } from '../../domain/value-objects/wish-id.vo';
import { WishlistTestContext } from '../../__tests__/fixtures/wishlist-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
} from '../../__tests__/fixtures/wishlist-test.data';

describe('Feature: one wish of the couple (R1, R7)', () => {
    let ctx: WishlistTestContext;
    let wish: Wish;

    beforeEach(() => {
        ctx = new WishlistTestContext();
        wish = ctx.givenWishOf(AS_A);
    });
    afterEach(() => WishId.resetForTests());

    const get = (context: ExecutionContext) =>
        ctx.getWishUseCase().execute(context, { wishId: wish.id.getValue() });

    it('tells the partner who claimed it that they did', async () => {
        ctx.givenClaimOf(AS_B, wish);
        await expect(get(AS_B)).resolves.toMatchObject({
            isOwner: false,
            claimedByMe: true,
        });
    });

    it('answers the author the same whether the partner claimed it or not (R7)', async () => {
        const before = await get(AS_A);
        ctx.givenClaimOf(AS_B, wish);
        await expect(get(AS_A)).resolves.toEqual(before);
        expect(before).toMatchObject({ isOwner: true, claimedByMe: false });
    });

    it('answers not found to another couple', async () => {
        await expect(get(AS_STRANGER)).rejects.toMatchObject({
            code: WishlistExceptionCodeEnum.WISH_NOT_FOUND,
        });
    });
});
