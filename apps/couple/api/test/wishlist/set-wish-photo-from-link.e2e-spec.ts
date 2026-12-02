import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { readWishlistEvents } from '@cocooning/couple-e2e-shared/fixtures';
import { WishlistException } from '@cocooning/couple-server-business-logic/wishlist';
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
    wishOf,
} from './wishlist-test-data';

describe('Feature: the image « Remplir » found becomes the photo of the saved card (R3, decision 0061)', () => {
    const wishlist = new WishlistTestApp();

    beforeAll(() => wishlist.start());
    afterAll(() => wishlist.stop());
    beforeEach(async () => {
        await wishlist.reset();
        wishlist.linkReader.givenImage(SHOP_IMAGE, JPEG_PHOTO);
    });

    describe('Scenario: the image can be read', () => {
        it('answers 200, downloads it once and stores it as the photo of the wish', async () => {
            const wishId = await wishlist.createdId(PARTNER_A);
            const response = await wishlist.setPhotoFromLink(
                PARTNER_A,
                wishId,
                SHOP_IMAGE,
            );
            expect(response).toMatchObject({
                status: 200,
                body: { wishId, isOwner: true, photoId: expect.any(String) },
            });
            expect(wishlist.linkReader.readAddresses).toEqual([SHOP_IMAGE]);
            const { photoId } = wishOf(response);
            await expect(
                wishlist.fileStorage.read(
                    `${COUPLE_ID}/wish-photos/${photoId}`,
                ),
            ).resolves.toMatchObject({
                content: JPEG_PHOTO,
                contentType: 'image/jpeg',
            });
            const events = await readWishlistEvents(wishlist.prisma, wishId);
            expect(events).toHaveLength(2);
        });
    });

    describe('Scenario: the image cannot become the photo; the card stays saved without it', () => {
        it('refuses an address that leads inside with 422 WISH_LINK_FORBIDDEN', async () => {
            const wishId = await wishlist.createdId(PARTNER_A);
            expect(
                await wishlist.setPhotoFromLink(
                    PARTNER_A,
                    wishId,
                    'http://intranet.example/a.jpg',
                ),
            ).toEqual(
                refusal(
                    422,
                    WishlistExceptionCodeEnum.WISH_LINK_FORBIDDEN,
                    'The address may not be read',
                ),
            );
            expect(
                wishOf(await wishlist.get(PARTNER_A, wishId)).photoId,
            ).toBeNull();
        });

        it('refuses an address that cannot be read with 422 WISH_LINK_UNREADABLE', async () => {
            const gone = 'https://boutique.example/gone.jpg';
            wishlist.linkReader.refuseWith(
                gone,
                new WishlistException({
                    code: WishlistExceptionCodeEnum.WISH_LINK_UNREADABLE,
                    message: 'The address could not be read',
                }),
            );
            const wishId = await wishlist.createdId(PARTNER_A);
            expect(
                await wishlist.setPhotoFromLink(PARTNER_A, wishId, gone),
            ).toEqual(
                refusal(
                    422,
                    WishlistExceptionCodeEnum.WISH_LINK_UNREADABLE,
                    'The address could not be read',
                ),
            );
        });

        it('refuses bytes that are not a photo with 422 WISH_PHOTO_INVALID', async () => {
            wishlist.linkReader.givenImage(SHOP_IMAGE, GIF_IMAGE);
            const wishId = await wishlist.createdId(PARTNER_A);
            expect(
                await wishlist.setPhotoFromLink(PARTNER_A, wishId, SHOP_IMAGE),
            ).toEqual(
                refusal(
                    422,
                    WishlistExceptionCodeEnum.WISH_PHOTO_INVALID,
                    'Invalid wish photo content',
                ),
            );
        });

        it('refuses an address that is not http(s) with 422, before reading it', async () => {
            const wishId = await wishlist.createdId(PARTNER_A);
            const response = await wishlist.setPhotoFromLink(
                PARTNER_A,
                wishId,
                'file:///etc/passwd',
            );
            expect(response.status).toBe(422);
            expect(wishlist.linkReader.readAddresses).toEqual([]);
        });
    });

    describe('Scenario: R5, only the author makes the API read an address', () => {
        it('refuses the partner with 403 and another couple with 404, without reading the address', async () => {
            const wishId = await wishlist.createdId(PARTNER_A);
            expect(
                await wishlist.setPhotoFromLink(PARTNER_B, wishId, SHOP_IMAGE),
            ).toEqual(
                refusal(
                    403,
                    WishlistExceptionCodeEnum.WISH_RESERVED_TO_OWNER,
                    'Reserved to the author of the wish',
                ),
            );
            expect(
                await wishlist.setPhotoFromLink(STRANGER, wishId, SHOP_IMAGE),
            ).toEqual(
                refusal(
                    404,
                    WishlistExceptionCodeEnum.WISH_NOT_FOUND,
                    'Wish not found',
                ),
            );
            expect(wishlist.linkReader.readAddresses).toEqual([]);
        });
    });
});
