import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { readWishlistEvents } from '@cocooning/couple-e2e-shared/fixtures';
import { WishRestoredEvent } from '@cocooning/couple-server-business-logic/wishlist';
import { WishlistTestApp } from './wishlist-test-app';
import {
    COUPLE_ID,
    PARTNER_A,
    PARTNER_B,
    STRANGER,
    refusal,
    sneakersOfA,
} from './wishlist-test-data';

describe('Feature: the author puts a wish back in their wishes (R11)', () => {
    const wishlist = new WishlistTestApp();

    beforeAll(() => wishlist.start());
    afterAll(() => wishlist.stop());
    beforeEach(() => wishlist.reset());

    it('answers 200 with the wish available again, and writes an outbox row that tells the claimer', async () => {
        const wishId = await wishlist.createdId(PARTNER_A);
        await wishlist.claim(PARTNER_B, wishId);
        await wishlist.setAside(PARTNER_A, wishId);
        expect(await wishlist.restore(PARTNER_A, wishId)).toEqual({
            status: 200,
            body: sneakersOfA(wishId),
        });
        const events = await readWishlistEvents(wishlist.prisma, wishId);
        expect(events[2]).toEqual({
            eventName: WishRestoredEvent.EVENT_NAME,
            coupleId: COUPLE_ID,
            aggregateId: wishId,
            userId: PARTNER_A,
            version: 3,
            published: false,
            eventData: { title: 'Baskets', claimedByPartner: true },
        });
    });

    it('refuses an available wish with 409, the partner with 403, another couple with 404', async () => {
        const wishId = await wishlist.createdId(PARTNER_A);
        expect((await wishlist.restore(PARTNER_A, wishId)).body).toMatchObject({
            code: WishlistExceptionCodeEnum.WISH_STATUS_INVALID,
            status: 409,
        });
        await wishlist.setAside(PARTNER_A, wishId);
        expect((await wishlist.restore(PARTNER_B, wishId)).body).toMatchObject({
            code: WishlistExceptionCodeEnum.WISH_RESERVED_TO_OWNER,
            status: 403,
        });
        expect(await wishlist.restore(STRANGER, wishId)).toEqual(
            refusal(
                404,
                WishlistExceptionCodeEnum.WISH_NOT_FOUND,
                'Wish not found',
            ),
        );
    });
});
