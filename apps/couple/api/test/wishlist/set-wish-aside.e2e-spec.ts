import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { readWishlistEvents } from '@cocooning/couple-e2e-shared/fixtures';
import { WishSetAsideEvent } from '@cocooning/couple-server-business-logic/wishlist';
import { WishlistTestApp } from './wishlist-test-app';
import {
    COUPLE_ID,
    PARTNER_A,
    PARTNER_B,
    STRANGER,
    refusal,
    sneakersOfA,
} from './wishlist-test-data';

describe('Feature: the author sets a wish aside (R9, R10)', () => {
    const wishlist = new WishlistTestApp();

    beforeAll(() => wishlist.start());
    afterAll(() => wishlist.stop());
    beforeEach(() => wishlist.reset());

    const setAsideRow = (wishId: string, claimedByPartner: boolean) => ({
        eventName: WishSetAsideEvent.EVENT_NAME,
        coupleId: COUPLE_ID,
        aggregateId: wishId,
        userId: PARTNER_A,
        version: 2,
        published: false,
        eventData: { title: 'Baskets', claimedByPartner },
    });

    it('answers 200 with the wish set aside, and writes an outbox row that tells nobody', async () => {
        const wishId = await wishlist.createdId(PARTNER_A);
        expect(await wishlist.setAside(PARTNER_A, wishId)).toEqual({
            status: 200,
            body: { ...sneakersOfA(wishId), status: 'SET_ASIDE' },
        });
        const events = await readWishlistEvents(wishlist.prisma, wishId);
        expect(events[1]).toEqual(setAsideRow(wishId, false));
    });

    it('writes an outbox row that tells the partner who claimed it (R10)', async () => {
        const wishId = await wishlist.createdId(PARTNER_A);
        await wishlist.claim(PARTNER_B, wishId);
        await wishlist.setAside(PARTNER_A, wishId);
        const events = await readWishlistEvents(wishlist.prisma, wishId);
        expect(events[1]).toEqual(setAsideRow(wishId, true));
    });

    it('refuses the partner with 403, and a wish already set aside with 409', async () => {
        const wishId = await wishlist.createdId(PARTNER_A);
        expect(await wishlist.setAside(PARTNER_B, wishId)).toEqual(
            refusal(
                403,
                WishlistExceptionCodeEnum.WISH_RESERVED_TO_OWNER,
                'Reserved to the author of the wish',
            ),
        );
        await wishlist.setAside(PARTNER_A, wishId);
        expect(await wishlist.setAside(PARTNER_A, wishId)).toEqual(
            refusal(
                409,
                WishlistExceptionCodeEnum.WISH_STATUS_INVALID,
                'The wish is not in the status this action needs',
            ),
        );
    });

    it('answers 404 to another couple', async () => {
        const wishId = await wishlist.createdId(PARTNER_A);
        expect(await wishlist.setAside(STRANGER, wishId)).toEqual(
            refusal(
                404,
                WishlistExceptionCodeEnum.WISH_NOT_FOUND,
                'Wish not found',
            ),
        );
    });
});
