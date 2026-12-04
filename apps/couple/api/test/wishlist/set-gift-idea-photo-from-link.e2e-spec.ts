import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { giftIdeaNotFound, giftIdeaOf } from './gift-idea-test-data';
import { WishlistTestApp } from './wishlist-test-app';
import {
    COUPLE_ID,
    GIF_IMAGE,
    JPEG_PHOTO,
    PARTNER_A,
    PARTNER_B,
    SHOP_IMAGE,
    STRANGER,
    refusal,
} from './wishlist-test-data';

describe('Feature: the image « Remplir » found becomes the photo of the idea (R14, decision 0067)', () => {
    const wishlist = new WishlistTestApp();

    beforeAll(() => wishlist.start());
    afterAll(() => wishlist.stop());
    beforeEach(() => wishlist.reset());

    it('answers 200 with the idea and stores the downloaded bytes', async () => {
        wishlist.linkReader.givenImage(SHOP_IMAGE, JPEG_PHOTO);
        const giftIdeaId = await wishlist.createdIdeaId(PARTNER_A);
        const response = await wishlist.setIdeaPhotoFromLink(
            PARTNER_A,
            giftIdeaId,
            SHOP_IMAGE,
        );
        expect(response.status).toBe(200);
        const { photoId } = giftIdeaOf(response);
        await expect(
            wishlist.fileStorage.read(
                `${COUPLE_ID}/gift-idea-photos/${photoId}`,
            ),
        ).resolves.toMatchObject({
            content: JPEG_PHOTO,
            contentType: 'image/jpeg',
        });
        expect(wishlist.linkReader.readAddresses).toEqual([SHOP_IMAGE]);
    });

    it('refuses an address the guarded reader forbids with 422 WISH_LINK_FORBIDDEN', async () => {
        const giftIdeaId = await wishlist.createdIdeaId(PARTNER_A);
        expect(
            await wishlist.setIdeaPhotoFromLink(
                PARTNER_A,
                giftIdeaId,
                'http://192.168.1.10/photo.jpg',
            ),
        ).toEqual(
            refusal(
                422,
                WishlistExceptionCodeEnum.WISH_LINK_FORBIDDEN,
                'The address may not be read',
            ),
        );
    });

    it('refuses an image that is not a photo with 422 WISH_PHOTO_INVALID', async () => {
        wishlist.linkReader.givenImage(SHOP_IMAGE, GIF_IMAGE);
        const giftIdeaId = await wishlist.createdIdeaId(PARTNER_A);
        const response = await wishlist.setIdeaPhotoFromLink(
            PARTNER_A,
            giftIdeaId,
            SHOP_IMAGE,
        );
        expect(response).toMatchObject({
            status: 422,
            body: { code: WishlistExceptionCodeEnum.WISH_PHOTO_INVALID },
        });
    });

    it.each([
        ['the partner', PARTNER_B],
        ['another couple', STRANGER],
    ])(
        'answers %s 404 GIFT_IDEA_NOT_FOUND without reading the address',
        async (_label, other) => {
            wishlist.linkReader.givenImage(SHOP_IMAGE, JPEG_PHOTO);
            const giftIdeaId = await wishlist.createdIdeaId(PARTNER_A);
            expect(
                await wishlist.setIdeaPhotoFromLink(
                    other,
                    giftIdeaId,
                    SHOP_IMAGE,
                ),
            ).toEqual(giftIdeaNotFound);
            expect(wishlist.linkReader.readAddresses).toEqual([]);
        },
    );
});
