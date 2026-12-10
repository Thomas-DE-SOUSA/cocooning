import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { readWishlistEvents } from '@cocooning/couple-e2e-shared/fixtures';
import { WishWithdrawnEvent } from '@cocooning/couple-server-business-logic/wishlist';
import { WishlistTestApp } from './wishlist-test-app';
import {
    COUPLE_ID,
    PARTNER_A,
    PARTNER_B,
    STRANGER,
    refusal,
    wishOf,
} from './wishlist-test-data';

describe('Feature: the author deletes a wish (R5, R12)', () => {
    const wishlist = new WishlistTestApp();

    beforeAll(() => wishlist.start());
    afterAll(() => wishlist.stop());
    beforeEach(() => wishlist.reset());

    const withdrawnRow = (wishId: string, claimedByPartner: boolean) => ({
        eventName: WishWithdrawnEvent.EVENT_NAME,
        coupleId: COUPLE_ID,
        aggregateId: wishId,
        userId: PARTNER_A,
        version: 2,
        published: false,
        eventData: { title: 'Baskets', claimedByPartner },
    });

    it('answers 204, deletes the claim with it, and writes an outbox row that tells the claimer', async () => {
        const wishId = await wishlist.createdId(PARTNER_A);
        await wishlist.claim(PARTNER_B, wishId);
        expect(await wishlist.delete(PARTNER_A, wishId)).toEqual({
            status: 204,
            body: null,
        });
        expect((await wishlist.listMine(PARTNER_A)).body).toEqual({
            items: [],
        });
        expect((await wishlist.listClaims(PARTNER_B)).body).toEqual({
            items: [],
        });
        const claims =
            await wishlist.prisma.includingDeleted.wishClaim.findMany();
        expect(claims).toMatchObject([{ wishId, deletedAt: expect.any(Date) }]);
        const events = await readWishlistEvents(wishlist.prisma, wishId);
        expect(events[1]).toEqual(withdrawnRow(wishId, true));
    });

    it('tells nobody when the claimer already bought it (R12)', async () => {
        const wishId = await wishlist.createdId(PARTNER_A);
        await wishlist.claim(PARTNER_B, wishId);
        await wishlist.markPurchased(PARTNER_B, wishId, true);
        await wishlist.delete(PARTNER_A, wishId);
        const events = await readWishlistEvents(wishlist.prisma, wishId);
        expect(events[1]).toEqual(withdrawnRow(wishId, false));
    });

    it('deletes the file of its photo (decision 0061)', async () => {
        const wishId = await wishlist.createdId(PARTNER_A);
        const { photoId } = wishOf(
            await wishlist.uploadPhoto(PARTNER_A, wishId),
        );
        await wishlist.delete(PARTNER_A, wishId);
        await expect(
            wishlist.fileStorage.read(`${COUPLE_ID}/wish-photos/${photoId}`),
        ).resolves.toBeNull();
    });

    it('refuses the partner with 403 and another couple with 404', async () => {
        const wishId = await wishlist.createdId(PARTNER_A);
        expect(await wishlist.delete(PARTNER_B, wishId)).toEqual(
            refusal(
                403,
                WishlistExceptionCodeEnum.WISH_RESERVED_TO_OWNER,
                'Reserved to the author of the wish',
            ),
        );
        expect(await wishlist.delete(STRANGER, wishId)).toEqual(
            refusal(
                404,
                WishlistExceptionCodeEnum.WISH_NOT_FOUND,
                'Wish not found',
            ),
        );
    });
});
