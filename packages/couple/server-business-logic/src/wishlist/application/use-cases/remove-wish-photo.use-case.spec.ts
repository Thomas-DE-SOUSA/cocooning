import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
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
    JPEG_PHOTO,
    MILLISECONDS_PER_HOUR,
    NOW,
    idOf,
} from '../../__tests__/fixtures/wishlist-test.data';

const REMOVED_AT = new Date(NOW.getTime() + 2 * MILLISECONDS_PER_HOUR);
const PHOTO_KEY = `${COUPLE_ID}/wish-photos/${idOf(4)}`;

describe('Feature: the author removes the photo of their wish (R2, R5)', () => {
    let ctx: WishlistTestContext;
    let wish: Wish;

    beforeEach(async () => {
        ctx = new WishlistTestContext();
        wish = ctx.givenWishOf(AS_A);
        ctx.advanceHours(1);
        await ctx
            .setWishPhotoUseCase()
            .execute(AS_A, { wishId: wish.id.getValue(), content: JPEG_PHOTO });
        ctx.advanceHours(1);
    });
    afterEach(() => WishId.resetForTests());

    const remove = (context: ExecutionContext = AS_A) =>
        ctx
            .removeWishPhotoUseCase()
            .execute(context, { wishId: wish.id.getValue() });

    describe('Scenario: the wish has a photo', () => {
        it('forgets it, deletes its file and records one edited event', async () => {
            await remove();
            expect(ctx.wishRepository.storedSnapshots[0]).toMatchObject({
                photo: null,
                version: 3,
            });
            await expect(ctx.fileStorage.read(PHOTO_KEY)).resolves.toBeNull();
            expect(ctx.eventPublisher.published.slice(1)).toEqual([
                {
                    eventId: idOf(5),
                    eventName: WishEditedEvent.EVENT_NAME,
                    aggregateId: wish.id.getValue(),
                    context: AS_A,
                    data: { title: 'Écharpe en laine' },
                    occurredAt: REMOVED_AT,
                },
            ]);
        });
    });

    describe('Scenario: refusals', () => {
        it('answers WISH_PHOTO_NOT_FOUND for a wish without photo', async () => {
            await remove();
            await expect(remove()).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.WISH_PHOTO_NOT_FOUND,
            });
        });

        it('refuses the partner with WISH_RESERVED_TO_OWNER and keeps the file', async () => {
            await expect(remove(AS_B)).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.WISH_RESERVED_TO_OWNER,
            });
            await expect(
                ctx.fileStorage.read(PHOTO_KEY),
            ).resolves.not.toBeNull();
            expect(ctx.eventPublisher.published).toHaveLength(1);
        });

        it('answers not found to another couple', async () => {
            await expect(remove(AS_STRANGER)).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.WISH_NOT_FOUND,
            });
        });
    });
});
