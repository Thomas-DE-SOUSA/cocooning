import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { InstantPhotoContentTypeEnum } from '@cocooning/couple-shared-kernel/enums';
import { INSTANT_PHOTO_MAX_BYTES } from '@cocooning/couple-shared-kernel/limits';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { WishId } from '../../domain/value-objects/wish-id.vo';
import { GiftIdeaTestContext } from '../../__tests__/fixtures/gift-idea-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    COUPLE_ID,
    FIRST_ID,
    GIF_IMAGE,
    JPEG_PHOTO,
    MILLISECONDS_PER_HOUR,
    NOW,
    PNG_PHOTO,
    SECOND_ID,
} from '../../__tests__/fixtures/wishlist-test.data';

const CHANGED_AT = new Date(NOW.getTime() + MILLISECONDS_PER_HOUR);
const fileKeyOf = (photoId: string): string =>
    `${COUPLE_ID}/gift-idea-photos/${photoId}`;

describe('Feature: the author gives their idea a photo of the phone (R14, R16)', () => {
    let ctx: GiftIdeaTestContext;

    beforeEach(() => {
        ctx = new GiftIdeaTestContext();
        ctx.givenGiftIdeaOf(AS_A);
        ctx.advanceHours(1);
    });
    afterEach(() => WishId.resetForTests());

    const setPhoto = (
        content: Uint8Array = JPEG_PHOTO,
        context: ExecutionContext = AS_A,
    ) =>
        ctx
            .setGiftIdeaPhotoUseCase()
            .execute(context, { giftIdeaId: FIRST_ID, content });

    describe('Scenario: a first photo', () => {
        it('returns the idea with its photo id', async () => {
            await expect(setPhoto()).resolves.toMatchObject({
                giftIdeaId: FIRST_ID,
                photoId: SECOND_ID,
                updatedAt: CHANGED_AT,
            });
        });

        it('stores the bytes under a key of the couple, typed by the bytes', async () => {
            await setPhoto(PNG_PHOTO);
            await expect(
                ctx.fileStorage.read(fileKeyOf(SECOND_ID)),
            ).resolves.toEqual({
                key: fileKeyOf(SECOND_ID),
                content: PNG_PHOTO,
                contentType: InstantPhotoContentTypeEnum.PNG,
            });
        });

        it('saves the idea at the next version, without any event', async () => {
            await setPhoto();
            expect(ctx.giftIdeaRepository.storedSnapshots[0]).toMatchObject({
                photo: {
                    photoId: SECOND_ID,
                    contentType: InstantPhotoContentTypeEnum.JPEG,
                },
                version: 2,
            });
            expect(ctx.eventPublisher.published).toEqual([]);
        });
    });

    describe('Scenario: a photo replaces another one', () => {
        it('stores the new file under a new key and deletes the old one', async () => {
            const first = await setPhoto(JPEG_PHOTO);
            const second = await setPhoto(PNG_PHOTO);
            expect(second.photoId).not.toBe(first.photoId);
            await expect(
                ctx.fileStorage.read(fileKeyOf(SECOND_ID)),
            ).resolves.toBeNull();
            await expect(
                ctx.fileStorage.read(fileKeyOf(second.photoId ?? '')),
            ).resolves.toMatchObject({ content: PNG_PHOTO });
        });
    });

    describe('Scenario: refusals', () => {
        const expectNothingStored = () => {
            expect(ctx.giftIdeaRepository.storedSnapshots[0]).toMatchObject({
                photo: null,
                version: 1,
            });
        };

        it.each([
            [
                'a file that is not a photo',
                GIF_IMAGE,
                WishlistExceptionCodeEnum.WISH_PHOTO_INVALID,
            ],
            [
                'a photo too large',
                new Uint8Array(INSTANT_PHOTO_MAX_BYTES + 1),
                WishlistExceptionCodeEnum.WISH_PHOTO_TOO_LARGE,
            ],
        ])('refuses %s like a wish photo', async (_label, content, code) => {
            await expect(setPhoto(content)).rejects.toMatchObject({ code });
            expectNothingStored();
        });

        it.each([
            ['the partner', AS_B],
            ['another couple', AS_STRANGER],
        ])(
            'answers %s GIFT_IDEA_NOT_FOUND before reading the bytes',
            async (_label, context) => {
                await expect(
                    setPhoto(GIF_IMAGE, context),
                ).rejects.toMatchObject({
                    code: WishlistExceptionCodeEnum.GIFT_IDEA_NOT_FOUND,
                });
                expectNothingStored();
            },
        );
    });
});
