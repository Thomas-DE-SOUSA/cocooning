import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { readWishlistEvents } from '@cocooning/couple-e2e-shared/fixtures';
import { WishEditedEvent } from '@cocooning/couple-server-business-logic/wishlist';
import { WishlistTestApp } from './wishlist-test-app';
import {
    COUPLE_ID,
    PARTNER_A,
    PARTNER_B,
    SCARF,
    SNEAKERS,
    STRANGER,
    refusal,
    sneakersOfA,
} from './wishlist-test-data';

describe('Feature: the author edits a wish (R2, R5)', () => {
    const wishlist = new WishlistTestApp();

    beforeAll(() => wishlist.start());
    afterAll(() => wishlist.stop());
    beforeEach(() => wishlist.reset());

    it('answers 200 with every new detail and writes its outbox row', async () => {
        const wishId = await wishlist.createdId(PARTNER_A, SCARF);
        const labelId = await wishlist.createdLabelId(PARTNER_B);
        expect(
            await wishlist.edit(PARTNER_A, wishId, { ...SNEAKERS, labelId }),
        ).toEqual({
            status: 200,
            body: { ...sneakersOfA(wishId), labelId },
        });
        const events = await readWishlistEvents(wishlist.prisma, wishId);
        expect(events[1]).toEqual({
            eventName: WishEditedEvent.EVENT_NAME,
            coupleId: COUPLE_ID,
            aggregateId: wishId,
            userId: PARTNER_A,
            version: 2,
            published: false,
            eventData: { title: 'Baskets' },
        });
    });

    it('refuses the partner with 403 WISH_RESERVED_TO_OWNER', async () => {
        const wishId = await wishlist.createdId(PARTNER_A);
        expect(await wishlist.edit(PARTNER_B, wishId, SCARF)).toEqual(
            refusal(
                403,
                WishlistExceptionCodeEnum.WISH_RESERVED_TO_OWNER,
                'Reserved to the author of the wish',
            ),
        );
    });

    it('answers 404 to another couple', async () => {
        const wishId = await wishlist.createdId(PARTNER_A);
        expect(await wishlist.edit(STRANGER, wishId, SCARF)).toEqual(
            refusal(
                404,
                WishlistExceptionCodeEnum.WISH_NOT_FOUND,
                'Wish not found',
            ),
        );
    });
});
