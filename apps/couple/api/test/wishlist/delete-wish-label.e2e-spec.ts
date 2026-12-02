import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { readWishlistEvents } from '@cocooning/couple-e2e-shared/fixtures';
import { WishLabelDeletedEvent } from '@cocooning/couple-server-business-logic/wishlist';
import { WishlistTestApp } from './wishlist-test-app';
import {
    COUPLE_ID,
    PARTNER_A,
    PARTNER_B,
    SCARF,
    STRANGER,
    refusal,
} from './wishlist-test-data';

describe('Feature: a partner deletes a wish label (R6)', () => {
    const wishlist = new WishlistTestApp();

    beforeAll(() => wishlist.start());
    afterAll(() => wishlist.stop());
    beforeEach(() => wishlist.reset());

    it('answers 204, keeps its wishes without it, and writes its outbox row', async () => {
        const wishLabelId = await wishlist.createdLabelId(PARTNER_A);
        const wishId = await wishlist.createdId(PARTNER_A, {
            ...SCARF,
            labelId: wishLabelId,
        });
        expect(await wishlist.deleteLabel(PARTNER_B, wishLabelId)).toEqual({
            status: 204,
            body: null,
        });
        expect((await wishlist.get(PARTNER_A, wishId)).body).toMatchObject({
            labelId: null,
        });
        expect(
            await wishlist.prisma.current.wish.findFirst({
                where: { id: wishId },
            }),
        ).toMatchObject({ version: 1 });
        const events = await readWishlistEvents(wishlist.prisma, wishLabelId);
        expect(events[1]).toEqual({
            eventName: WishLabelDeletedEvent.EVENT_NAME,
            coupleId: COUPLE_ID,
            aggregateId: wishLabelId,
            userId: PARTNER_B,
            version: 2,
            published: false,
            eventData: null,
        });
    });

    it('answers 404 to another couple', async () => {
        const wishLabelId = await wishlist.createdLabelId(PARTNER_A);
        expect(await wishlist.deleteLabel(STRANGER, wishLabelId)).toEqual(
            refusal(
                404,
                WishlistExceptionCodeEnum.WISH_LABEL_NOT_FOUND,
                'Wish label not found',
            ),
        );
    });
});
