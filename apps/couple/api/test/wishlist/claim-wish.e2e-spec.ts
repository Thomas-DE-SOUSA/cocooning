import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { readWishlistEvents } from '@cocooning/couple-e2e-shared/fixtures';
import { WishClaimCreatedEvent } from '@cocooning/couple-server-business-logic/wishlist';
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

describe('Feature: « Je m’en occupe » (R7)', () => {
    const wishlist = new WishlistTestApp();

    beforeAll(() => wishlist.start());
    afterAll(() => wishlist.stop());
    beforeEach(() => wishlist.reset());

    it('answers 201 with the new item of « À offrir » and writes its outbox row', async () => {
        const wishId = await wishlist.createdId(PARTNER_A);
        const response = await wishlist.claim(PARTNER_B, wishId);
        const { wishClaimId } = wishClaimOf(response);
        expect(response).toEqual({
            status: 201,
            body: {
                ...sneakersOfA(wishId),
                isOwner: false,
                claimedByMe: true,
                wishClaimId,
                purchased: false,
            },
        });
        expect(await readWishlistEvents(wishlist.prisma, wishClaimId)).toEqual([
            {
                eventName: WishClaimCreatedEvent.EVENT_NAME,
                coupleId: COUPLE_ID,
                aggregateId: wishClaimId,
                userId: PARTNER_B,
                version: 1,
                published: false,
                eventData: { wishId },
            },
        ]);
    });

    it('refuses one’s own wish with 403 WISH_CLAIM_OWN_WISH', async () => {
        const wishId = await wishlist.createdId(PARTNER_A);
        expect(await wishlist.claim(PARTNER_A, wishId)).toEqual(
            refusal(
                403,
                WishlistExceptionCodeEnum.WISH_CLAIM_OWN_WISH,
                'A partner cannot claim their own wish',
            ),
        );
    });

    it('refuses a wish set aside with 409 WISH_CLAIM_WISH_SET_ASIDE (R9)', async () => {
        const wishId = await wishlist.createdId(PARTNER_A);
        await wishlist.setAside(PARTNER_A, wishId);
        expect(await wishlist.claim(PARTNER_B, wishId)).toEqual(
            refusal(
                409,
                WishlistExceptionCodeEnum.WISH_CLAIM_WISH_SET_ASIDE,
                'A wish set aside cannot be claimed',
            ),
        );
    });

    it('refuses a second claim with 409 WISH_CLAIM_ALREADY_TAKEN', async () => {
        const wishId = await wishlist.createdId(PARTNER_A);
        await wishlist.claim(PARTNER_B, wishId);
        expect(await wishlist.claim(PARTNER_B, wishId)).toEqual(
            refusal(
                409,
                WishlistExceptionCodeEnum.WISH_CLAIM_ALREADY_TAKEN,
                'The wish is already claimed',
            ),
        );
    });

    it('answers 404 to another couple', async () => {
        const wishId = await wishlist.createdId(PARTNER_A);
        expect(await wishlist.claim(STRANGER, wishId)).toEqual(
            refusal(
                404,
                WishlistExceptionCodeEnum.WISH_NOT_FOUND,
                'Wish not found',
            ),
        );
    });
});
