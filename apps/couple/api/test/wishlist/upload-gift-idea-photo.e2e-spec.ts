import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { INSTANT_PHOTO_MAX_BYTES } from '@cocooning/couple-shared-kernel/limits';
import { giftIdeaNotFound, giftIdeaOf, watchIdea } from './gift-idea-test-data';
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
} from './wishlist-test-data';

const tooLarge = (): Uint8Array => {
    const bytes = new Uint8Array(INSTANT_PHOTO_MAX_BYTES + 1);
    bytes.set(JPEG_PHOTO);
    return bytes;
};

describe('Feature: the author gives their idea a photo of the phone (R14, R16)', () => {
    const wishlist = new WishlistTestApp();
    const fileKeyOf = (photoId: string | null) =>
        `${COUPLE_ID}/gift-idea-photos/${photoId}`;

    beforeAll(() => wishlist.start());
    afterAll(() => wishlist.stop());
    beforeEach(() => wishlist.reset());

    it('answers 200 with the idea and its new photo id, and stores the bytes typed by them', async () => {
        const giftIdeaId = await wishlist.createdIdeaId(PARTNER_A);
        const response = await wishlist.uploadIdeaPhoto(
            PARTNER_A,
            giftIdeaId,
            PNG_PHOTO,
        );
        expect(response).toEqual({
            status: 200,
            body: { ...watchIdea(giftIdeaId), photoId: expect.any(String) },
        });
        await expect(
            wishlist.fileStorage.read(fileKeyOf(giftIdeaOf(response).photoId)),
        ).resolves.toMatchObject({ contentType: 'image/png' });
    });

    it('replaces a former photo and deletes its file', async () => {
        const giftIdeaId = await wishlist.createdIdeaId(PARTNER_A);
        const first = giftIdeaOf(
            await wishlist.uploadIdeaPhoto(PARTNER_A, giftIdeaId),
        );
        const second = giftIdeaOf(
            await wishlist.uploadIdeaPhoto(PARTNER_A, giftIdeaId, PNG_PHOTO),
        );
        expect(second.photoId).not.toBe(first.photoId);
        await expect(
            wishlist.fileStorage.read(fileKeyOf(first.photoId)),
        ).resolves.toBeNull();
    });

    it('refuses a file that is not a photo with 422 WISH_PHOTO_INVALID', async () => {
        const giftIdeaId = await wishlist.createdIdeaId(PARTNER_A);
        expect(
            await wishlist.uploadIdeaPhoto(PARTNER_A, giftIdeaId, GIF_IMAGE),
        ).toEqual(
            refusal(
                422,
                WishlistExceptionCodeEnum.WISH_PHOTO_INVALID,
                'Invalid wish photo content',
            ),
        );
    });

    it('refuses a photo past the bound with 422 WISH_PHOTO_TOO_LARGE', async () => {
        const giftIdeaId = await wishlist.createdIdeaId(PARTNER_A);
        expect(
            await wishlist.uploadIdeaPhoto(PARTNER_A, giftIdeaId, tooLarge()),
        ).toEqual(
            refusal(
                422,
                WishlistExceptionCodeEnum.WISH_PHOTO_TOO_LARGE,
                'Wish photo too large',
                { max: INSTANT_PHOTO_MAX_BYTES },
            ),
        );
    });

    it.each([
        ['the partner', PARTNER_B],
        ['another couple', STRANGER],
    ])(
        'answers %s 404 GIFT_IDEA_NOT_FOUND and stores nothing',
        async (_label, other) => {
            const giftIdeaId = await wishlist.createdIdeaId(PARTNER_A);
            expect(await wishlist.uploadIdeaPhoto(other, giftIdeaId)).toEqual(
                giftIdeaNotFound,
            );
            expect(
                (await wishlist.getIdea(PARTNER_A, giftIdeaId)).body,
            ).toMatchObject({ photoId: null });
        },
    );
});
