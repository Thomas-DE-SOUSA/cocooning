import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { InstantPhotoContentTypeEnum } from '@cocooning/couple-shared-kernel/enums';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { WishEditedEvent } from '../../domain/events/wish-edited.event';
import type { Wish } from '../../domain/models/wish.aggregate';
import { WishId } from '../../domain/value-objects/wish-id.vo';
import { WishlistTestContext } from '../../__tests__/fixtures/wishlist-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    COUPLE_ID,
    GIF_IMAGE,
    JPEG_PHOTO,
    MILLISECONDS_PER_HOUR,
    NOW,
    PNG_PHOTO,
    idOf,
} from '../../__tests__/fixtures/wishlist-test.data';

const CHANGED_AT = new Date(NOW.getTime() + MILLISECONDS_PER_HOUR);
const fileKeyOf = (photoId: string): string =>
    `${COUPLE_ID}/wish-photos/${photoId}`;

describe('Feature: the author gives their wish a photo of the phone (R2, R5)', () => {
    let ctx: WishlistTestContext;
    let wish: Wish;

    beforeEach(() => {
        ctx = new WishlistTestContext();
        wish = ctx.givenWishOf(AS_A);
        ctx.advanceHours(1);
    });
    afterEach(() => WishId.resetForTests());

    const setPhoto = (
        content: Uint8Array = JPEG_PHOTO,
        context: ExecutionContext = AS_A,
    ) =>
        ctx
            .setWishPhotoUseCase()
            .execute(context, { wishId: wish.id.getValue(), content });

    describe('Scenario: a first photo', () => {
        it('returns the wish with its photo id', async () => {
            const view = await setPhoto();
            expect(view).toMatchObject({
                wishId: wish.id.getValue(),
                isOwner: true,
                claimedByMe: false,
                photoId: idOf(4),
                updatedAt: CHANGED_AT,
            });
        });

        it('stores the bytes under a key that starts with the couple, typed by the bytes', async () => {
            await setPhoto(PNG_PHOTO);
            await expect(
                ctx.fileStorage.read(fileKeyOf(idOf(4))),
            ).resolves.toEqual({
                key: fileKeyOf(idOf(4)),
                content: PNG_PHOTO,
                contentType: InstantPhotoContentTypeEnum.PNG,
            });
        });

        it('saves the wish at the next version and records one edited event, without the bytes', async () => {
            await setPhoto();
            expect(ctx.wishRepository.storedSnapshots[0]).toMatchObject({
                photo: {
                    photoId: idOf(4),
                    contentType: InstantPhotoContentTypeEnum.JPEG,
                },
                version: 2,
            });
            const expected = {
                eventId: idOf(3),
                eventName: WishEditedEvent.EVENT_NAME,
                aggregateId: wish.id.getValue(),
                context: AS_A,
                data: { title: 'Écharpe en laine' },
                occurredAt: CHANGED_AT,
            };
            expect(ctx.wishRepository.persistedEvents).toEqual([expected]);
            expect(ctx.eventPublisher.published).toEqual([expected]);
        });
    });

    describe('Scenario: a photo replaces another one', () => {
        it('stores the new file under a new key and deletes the old one', async () => {
            const first = await setPhoto(JPEG_PHOTO);
            ctx.advanceHours(1);
            const second = await setPhoto(PNG_PHOTO);
            expect(second.photoId).not.toBe(first.photoId);
            await expect(
                ctx.fileStorage.read(fileKeyOf(first.photoId ?? '')),
            ).resolves.toBeNull();
            await expect(
                ctx.fileStorage.read(fileKeyOf(second.photoId ?? '')),
            ).resolves.toMatchObject({ content: PNG_PHOTO });
        });
    });

    describe('Scenario: refusals', () => {
        const expectNothingStored = () => {
            expect(ctx.wishRepository.storedSnapshots[0]).toMatchObject({
                photo: null,
                version: 1,
            });
            expect(ctx.eventPublisher.published).toEqual([]);
        };

        it('refuses a file that is not a photo with WISH_PHOTO_INVALID', async () => {
            await expect(setPhoto(GIF_IMAGE)).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.WISH_PHOTO_INVALID,
            });
            expectNothingStored();
        });

        it('refuses the partner with WISH_RESERVED_TO_OWNER before reading the bytes', async () => {
            await expect(setPhoto(GIF_IMAGE, AS_B)).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.WISH_RESERVED_TO_OWNER,
            });
            expectNothingStored();
        });

        it('answers not found to another couple', async () => {
            await expect(
                setPhoto(JPEG_PHOTO, AS_STRANGER),
            ).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.WISH_NOT_FOUND,
            });
        });
    });
});
