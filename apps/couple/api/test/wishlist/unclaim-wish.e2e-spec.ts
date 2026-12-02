import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { readWishlistEvents } from '@cocooning/couple-e2e-shared/fixtures';
import { WishClaimWithdrawnEvent } from '@cocooning/couple-server-business-logic/wishlist';
import { WishlistTestApp } from './wishlist-test-app';
import {
    COUPLE_ID,
    PARTNER_A,
    PARTNER_B,
    STRANGER,
    refusal,
    wishClaimOf,
} from './wishlist-test-data';

const CLAIM_NOT_FOUND = refusal(
    404,
    WishlistExceptionCodeEnum.WISH_CLAIM_NOT_FOUND,
    'Wish claim not found',
);

describe('Feature: « Je ne m’en occupe plus » (R7)', () => {
    const wishlist = new WishlistTestApp();

    beforeAll(() => wishlist.start());
    afterAll(() => wishlist.stop());
    beforeEach(() => wishlist.reset());

    it('answers 204, frees the wish and writes its outbox row', async () => {
        const wishId = await wishlist.createdId(PARTNER_A);
        const { wishClaimId } = wishClaimOf(
            await wishlist.claim(PARTNER_B, wishId),
        );
        expect(await wishlist.unclaim(PARTNER_B, wishId)).toEqual({
            status: 204,
            body: null,
        });
        expect((await wishlist.listClaims(PARTNER_B)).body).toEqual({
            items: [],
        });
        expect((await wishlist.claim(PARTNER_B, wishId)).status).toBe(201);
        const events = await readWishlistEvents(wishlist.prisma, wishClaimId);
        expect(events[1]).toEqual({
            eventName: WishClaimWithdrawnEvent.EVENT_NAME,
            coupleId: COUPLE_ID,
            aggregateId: wishClaimId,
            userId: PARTNER_B,
            version: 2,
            published: false,
            eventData: null,
        });
    });

    it('answers 404 to the author and to another couple, as for no claim at all (R7)', async () => {
        const wishId = await wishlist.createdId(PARTNER_A);
        const unclaimed = await wishlist.createdId(PARTNER_A);
        await wishlist.claim(PARTNER_B, wishId);
        expect(await wishlist.unclaim(PARTNER_A, wishId)).toEqual(
            CLAIM_NOT_FOUND,
        );
        expect(await wishlist.unclaim(PARTNER_A, unclaimed)).toEqual(
            CLAIM_NOT_FOUND,
        );
        expect(await wishlist.unclaim(STRANGER, wishId)).toEqual(
            CLAIM_NOT_FOUND,
        );
    });
});
