import {
    WishDesireLevelEnum,
    WishStatusEnum,
} from '@cocooning/couple-shared-kernel/enums';
import { WishId } from '../../domain/value-objects/wish-id.vo';
import { WishlistTestContext } from '../../__tests__/fixtures/wishlist-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
} from '../../__tests__/fixtures/wishlist-test.data';

describe('Feature: « À offrir » (R8, R10)', () => {
    let ctx: WishlistTestContext;

    beforeEach(() => {
        ctx = new WishlistTestContext();
    });
    afterEach(() => WishId.resetForTests());

    it('lists the wishes the giver claimed, in the order of R4, set aside ones greyed', async () => {
        const low = ctx.givenWishOf(AS_A, {
            title: 'Livre',
            desireLevel: WishDesireLevelEnum.LOW,
        });
        const high = ctx.givenWishOf(AS_A, {
            title: 'Montre',
            priceCents: 15_000,
            desireLevel: WishDesireLevelEnum.HIGH,
        });
        ctx.givenWishOf(AS_A, { title: 'Pas prise' });
        ctx.givenClaimOf(AS_B, low, true);
        ctx.givenClaimOf(AS_B, high);
        ctx.givenSetAside(low);
        const items = await ctx.listMyWishClaimsUseCase().execute(AS_B);
        expect(
            items.map(
                ({ title, priceCents, status, claimedByMe, purchased }) => ({
                    title,
                    priceCents,
                    status,
                    claimedByMe,
                    purchased,
                }),
            ),
        ).toEqual([
            {
                title: 'Montre',
                priceCents: 15_000,
                status: WishStatusEnum.AVAILABLE,
                claimedByMe: true,
                purchased: false,
            },
            {
                title: 'Livre',
                priceCents: null,
                status: WishStatusEnum.SET_ASIDE,
                claimedByMe: true,
                purchased: true,
            },
        ]);
    });

    it('is empty for the author and for another couple (R7)', async () => {
        ctx.givenClaimOf(AS_B, ctx.givenWishOf(AS_A));
        await expect(
            ctx.listMyWishClaimsUseCase().execute(AS_A),
        ).resolves.toEqual([]);
        await expect(
            ctx.listMyWishClaimsUseCase().execute(AS_STRANGER),
        ).resolves.toEqual([]);
    });
});
