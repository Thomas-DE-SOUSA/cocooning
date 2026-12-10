import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { readWishlistEvents } from '@cocooning/couple-e2e-shared/fixtures';
import { WishEditedEvent } from '@cocooning/couple-server-business-logic/wishlist';
import { WishlistTestApp } from './wishlist-test-app';
import {
    COUPLE_ID,
    PARTNER_A,
    PARTNER_B,
    STRANGER,
    refusal,
    wishOf,
} from './wishlist-test-data';

describe('Feature: the author removes the photo of their wish (R2, R5)', () => {
    const wishlist = new WishlistTestApp();

    beforeAll(() => wishlist.start());
    afterAll(() => wishlist.stop());
    beforeEach(() => wishlist.reset());

    const photographed = async () => {
        const wishId = await wishlist.createdId(PARTNER_A);
        const { photoId } = wishOf(
            await wishlist.uploadPhoto(PARTNER_A, wishId),
        );
        return { wishId, fileKey: `${COUPLE_ID}/wish-photos/${photoId}` };
    };

    it('answers 204, forgets the photo, deletes its file and writes an edited outbox row', async () => {
        const { wishId, fileKey } = await photographed();
        expect(await wishlist.removePhoto(PARTNER_A, wishId)).toEqual({
            status: 204,
            body: null,
        });
        expect(
            wishOf(await wishlist.get(PARTNER_B, wishId)).photoId,
        ).toBeNull();
        await expect(wishlist.fileStorage.read(fileKey)).resolves.toBeNull();
        const events = await readWishlistEvents(wishlist.prisma, wishId);
        expect(events[2]).toMatchObject({
            eventName: WishEditedEvent.EVENT_NAME,
            version: 3,
            eventData: { title: 'Baskets' },
        });
    });

    it('answers 404 WISH_PHOTO_NOT_FOUND for a wish without photo', async () => {
        const wishId = await wishlist.createdId(PARTNER_A);
        expect(await wishlist.removePhoto(PARTNER_A, wishId)).toEqual(
            refusal(
                404,
                WishlistExceptionCodeEnum.WISH_PHOTO_NOT_FOUND,
                'The wish has no photo',
            ),
        );
    });

    it('refuses the partner with 403 and another couple with 404, and keeps the file', async () => {
        const { wishId, fileKey } = await photographed();
        expect(await wishlist.removePhoto(PARTNER_B, wishId)).toEqual(
            refusal(
                403,
                WishlistExceptionCodeEnum.WISH_RESERVED_TO_OWNER,
                'Reserved to the author of the wish',
            ),
        );
        expect(await wishlist.removePhoto(STRANGER, wishId)).toEqual(
            refusal(
                404,
                WishlistExceptionCodeEnum.WISH_NOT_FOUND,
                'Wish not found',
            ),
        );
        await expect(
            wishlist.fileStorage.read(fileKey),
        ).resolves.not.toBeNull();
    });
});
