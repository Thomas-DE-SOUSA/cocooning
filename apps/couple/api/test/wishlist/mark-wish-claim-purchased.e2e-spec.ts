import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { readWishlistEvents } from '@cocooning/couple-e2e-shared/fixtures';
import { WishClaimPurchaseMarkedEvent } from '@cocooning/couple-server-business-logic/wishlist';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { WishlistTestApp } from './wishlist-test-app';
import {
    COUPLE_ID,
    PARTNER_A,
    PARTNER_B,
    STRANGER,
    refusal,
    sneakersOfA,
    wishClaimOf,
} from './wishlist-test-data';

describe('Feature: the giver ticks « Acheté » (R8)', () => {
    const wishlist = new WishlistTestApp();

    beforeAll(() => wishlist.start());
    afterAll(() => wishlist.stop());
    beforeEach(() => wishlist.reset());

    it('answers 200 with the item purchased and writes its outbox row', async () => {
        const wishId = await wishlist.createdId(PARTNER_A);
        const { wishClaimId } = wishClaimOf(
            await wishlist.claim(PARTNER_B, wishId),
        );
        expect(await wishlist.markPurchased(PARTNER_B, wishId, true)).toEqual({
            status: 200,
            body: {
                ...sneakersOfA(wishId),
                isOwner: false,
                claimedByMe: true,
                wishClaimId,
                purchased: true,
            },
        });
        const events = await readWishlistEvents(wishlist.prisma, wishClaimId);
        expect(events[1]).toEqual({
            eventName: WishClaimPurchaseMarkedEvent.EVENT_NAME,
            coupleId: COUPLE_ID,
            aggregateId: wishClaimId,
            userId: PARTNER_B,
            version: 2,
            published: false,
            eventData: { purchased: true },
        });
    });

    it('answers 404 to the author and to another couple (R7)', async () => {
        const wishId = await wishlist.createdId(PARTNER_A);
        await wishlist.claim(PARTNER_B, wishId);
        const notFound = refusal(
            404,
            WishlistExceptionCodeEnum.WISH_CLAIM_NOT_FOUND,
            'Wish claim not found',
        );
        expect(await wishlist.markPurchased(PARTNER_A, wishId, true)).toEqual(
            notFound,
        );
        expect(await wishlist.markPurchased(STRANGER, wishId, true)).toEqual(
            notFound,
        );
    });

    it('answers 422 to a body without the box', async () => {
        const wishId = await wishlist.createdId(PARTNER_A);
        await wishlist.claim(PARTNER_B, wishId);
        const response = await wishlist
            .as(PARTNER_B)
            .patch(
                ApiRouterEnum.WISH_CLAIM_PURCHASE_MARK.replace(
                    ':wishId',
                    wishId,
                ),
                { purchased: 'yes' },
            );
        expect(response.status).toBe(422);
    });
});
