import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { readWishlistEvents } from '@cocooning/couple-e2e-shared/fixtures';
import { WishEditedEvent } from '@cocooning/couple-server-business-logic/wishlist';
import { INSTANT_PHOTO_MAX_BYTES } from '@cocooning/couple-shared-kernel/limits';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { WishlistTestApp } from './wishlist-test-app';
import {
    COUPLE_ID,
    GIF_IMAGE,
    JPEG_PHOTO,
    PARTNER_A,
    PARTNER_B,
    PNG_PHOTO,
    STRANGER,
    refusal,
    sneakersOfA,
    wishOf,
} from './wishlist-test-data';

const invalidPhoto = refusal(
    422,
    WishlistExceptionCodeEnum.WISH_PHOTO_INVALID,
    'Invalid wish photo content',
);

const tooLarge = (): Uint8Array => {
    const bytes = new Uint8Array(INSTANT_PHOTO_MAX_BYTES + 1);
    bytes.set(JPEG_PHOTO);
    return bytes;
};

describe('Feature: the author gives their wish a photo of the phone (R2, R5)', () => {
    const wishlist = new WishlistTestApp();
    const fileKeyOf = (photoId: string | null) =>
        `${COUPLE_ID}/wish-photos/${photoId}`;

    beforeAll(() => wishlist.start());
    afterAll(() => wishlist.stop());
    beforeEach(() => wishlist.reset());

    describe('Scenario: a photo of the phone camera', () => {
        it('answers 200 with the wish and its new photo id', async () => {
            const wishId = await wishlist.createdId(PARTNER_A);
            const response = await wishlist.uploadPhoto(PARTNER_A, wishId);
            expect(response).toEqual({
                status: 200,
                body: { ...sneakersOfA(wishId), photoId: expect.any(String) },
            });
        });

        it('stores its bytes under a key that starts with the couple, typed by its bytes', async () => {
            const wishId = await wishlist.createdId(PARTNER_A);
            const { photoId } = wishOf(
                await wishlist.uploadPhoto(PARTNER_A, wishId, PNG_PHOTO),
            );
            await expect(
                wishlist.fileStorage.read(fileKeyOf(photoId)),
            ).resolves.toMatchObject({ contentType: 'image/png' });
        });

        it('writes an edited outbox row with the title, without the bytes', async () => {
            const wishId = await wishlist.createdId(PARTNER_A);
            await wishlist.uploadPhoto(PARTNER_A, wishId);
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

        it('replaces a former photo and deletes its file', async () => {
            const wishId = await wishlist.createdId(PARTNER_A);
            const first = wishOf(await wishlist.uploadPhoto(PARTNER_A, wishId));
            const second = wishOf(
                await wishlist.uploadPhoto(PARTNER_A, wishId, PNG_PHOTO),
            );
            expect(second.photoId).not.toBe(first.photoId);
            await expect(
                wishlist.fileStorage.read(fileKeyOf(first.photoId)),
            ).resolves.toBeNull();
        });

        it('answers the author the same whether the partner claimed the wish or not (R7)', async () => {
            const claimed = await wishlist.createdId(PARTNER_A);
            const free = await wishlist.createdId(PARTNER_A);
            await wishlist.claim(PARTNER_B, claimed);
            const withClaim = await wishlist.uploadPhoto(PARTNER_A, claimed);
            const withoutClaim = await wishlist.uploadPhoto(PARTNER_A, free);
            const comparable = (body: unknown) => ({
                ...(body as object),
                wishId: null,
                photoId: null,
            });
            expect(comparable(withClaim.body)).toEqual(
                comparable(withoutClaim.body),
            );
        });
    });

    describe('Scenario: R2, a file that is not an accepted photo', () => {
        it('refuses a GIF with 422 WISH_PHOTO_INVALID', async () => {
            const wishId = await wishlist.createdId(PARTNER_A);
            expect(
                await wishlist.uploadPhoto(PARTNER_A, wishId, GIF_IMAGE),
            ).toEqual(invalidPhoto);
        });

        it('refuses a photo heavier than INSTANT_PHOTO_MAX_BYTES with 422 WISH_PHOTO_TOO_LARGE, stopped by multer', async () => {
            const wishId = await wishlist.createdId(PARTNER_A);
            expect(
                await wishlist.uploadPhoto(PARTNER_A, wishId, tooLarge()),
            ).toEqual(
                refusal(
                    422,
                    WishlistExceptionCodeEnum.WISH_PHOTO_TOO_LARGE,
                    'Wish photo too large',
                    { max: INSTANT_PHOTO_MAX_BYTES },
                ),
            );
        });

        it('refuses a form without the photo with 422', async () => {
            const wishId = await wishlist.createdId(PARTNER_A);
            const response = await wishlist
                .as(PARTNER_A)
                .putForm(
                    ApiRouterEnum.WISH_PHOTO_UPLOAD.replace(':wishId', wishId),
                    new FormData(),
                );
            expect(response).toEqual(invalidPhoto);
        });
    });

    describe('Scenario: R5, only the author', () => {
        it('refuses the partner with 403 and another couple with 404', async () => {
            const wishId = await wishlist.createdId(PARTNER_A);
            expect(await wishlist.uploadPhoto(PARTNER_B, wishId)).toEqual(
                refusal(
                    403,
                    WishlistExceptionCodeEnum.WISH_RESERVED_TO_OWNER,
                    'Reserved to the author of the wish',
                ),
            );
            expect(await wishlist.uploadPhoto(STRANGER, wishId)).toEqual(
                refusal(
                    404,
                    WishlistExceptionCodeEnum.WISH_NOT_FOUND,
                    'Wish not found',
                ),
            );
            expect(
                wishOf(await wishlist.get(PARTNER_A, wishId)).photoId,
            ).toBeNull();
        });
    });
});
