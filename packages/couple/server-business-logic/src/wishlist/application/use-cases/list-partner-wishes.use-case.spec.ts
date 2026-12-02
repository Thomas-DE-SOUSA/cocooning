import { WishStatusEnum } from '@cocooning/couple-shared-kernel/enums';
import { WishId } from '../../domain/value-objects/wish-id.vo';
import { WishlistTestContext } from '../../__tests__/fixtures/wishlist-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    PARTNER_A,
} from '../../__tests__/fixtures/wishlist-test.data';

describe('Feature: « Ses envies » (R1, R7, R9)', () => {
    let ctx: WishlistTestContext;

    beforeEach(() => {
        ctx = new WishlistTestContext();
    });
    afterEach(() => WishId.resetForTests());

    it('lists the partner’s wishes, telling which ones the reader claimed', async () => {
        const claimed = ctx.givenWishOf(AS_A, { title: 'Prise' });
        ctx.givenWishOf(AS_A, { title: 'Libre' });
        ctx.givenSetAsideWishOf(AS_A, { title: 'De côté' });
        ctx.givenWishOf(AS_B, { title: 'À moi' });
        ctx.givenClaimOf(AS_B, claimed);
        const views = await ctx.listPartnerWishesUseCase().execute(AS_B);
        expect(
            views.map(({ title, ownerId, isOwner, status, claimedByMe }) => ({
                title,
                ownerId,
                isOwner,
                status,
                claimedByMe,
            })),
        ).toEqual([
            {
                title: 'De côté',
                ownerId: PARTNER_A,
                isOwner: false,
                status: WishStatusEnum.SET_ASIDE,
                claimedByMe: false,
            },
            {
                title: 'Libre',
                ownerId: PARTNER_A,
                isOwner: false,
                status: WishStatusEnum.AVAILABLE,
                claimedByMe: false,
            },
            {
                title: 'Prise',
                ownerId: PARTNER_A,
                isOwner: false,
                status: WishStatusEnum.AVAILABLE,
                claimedByMe: true,
            },
        ]);
    });

    it('gives another couple none of them (core.md rule 27)', async () => {
        ctx.givenWishOf(AS_A);
        await expect(
            ctx.listPartnerWishesUseCase().execute(AS_STRANGER),
        ).resolves.toEqual([]);
    });
});
