import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { WishId } from '../../domain/value-objects/wish-id.vo';
import { GiftIdeaTestContext } from '../../__tests__/fixtures/gift-idea-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    COUPLE_ID,
    FIRST_ID,
    JPEG_PHOTO,
    MILLISECONDS_PER_HOUR,
    NOW,
    SECOND_ID,
} from '../../__tests__/fixtures/wishlist-test.data';

const DELETED_AT = new Date(NOW.getTime() + MILLISECONDS_PER_HOUR);
const PHOTO_KEY = `${COUPLE_ID}/gift-idea-photos/${SECOND_ID}`;

describe('Feature: the author deletes their gift idea (R16)', () => {
    let ctx: GiftIdeaTestContext;

    beforeEach(() => {
        ctx = new GiftIdeaTestContext();
        ctx.givenGiftIdeaOf(AS_A);
    });
    afterEach(() => WishId.resetForTests());

    const remove = (context: ExecutionContext = AS_A) =>
        ctx.deleteGiftIdeaUseCase().execute(context, { giftIdeaId: FIRST_ID });

    it('deletes it softly, at the next version, and lists it no more', async () => {
        ctx.advanceHours(1);
        await remove();
        expect(ctx.giftIdeaRepository.storedSnapshots[0]).toMatchObject({
            version: 2,
            metadata: { deletedAt: DELETED_AT.toISOString() },
        });
        await expect(
            ctx.listMyGiftIdeasUseCase().execute(AS_A),
        ).resolves.toEqual([]);
        expect(ctx.eventPublisher.published).toEqual([]);
    });

    it('deletes the file of its photo after the idea', async () => {
        await ctx
            .setGiftIdeaPhotoUseCase()
            .execute(AS_A, { giftIdeaId: FIRST_ID, content: JPEG_PHOTO });
        await remove();
        await expect(ctx.fileStorage.read(PHOTO_KEY)).resolves.toBeNull();
    });

    it('answers GIFT_IDEA_NOT_FOUND once deleted', async () => {
        await remove();
        await expect(remove()).rejects.toMatchObject({
            code: WishlistExceptionCodeEnum.GIFT_IDEA_NOT_FOUND,
        });
    });

    it.each([
        ['the partner', AS_B],
        ['another couple', AS_STRANGER],
    ])(
        'answers %s GIFT_IDEA_NOT_FOUND and deletes nothing',
        async (_label, context) => {
            await expect(remove(context)).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.GIFT_IDEA_NOT_FOUND,
            });
            expect(ctx.giftIdeaRepository.storedSnapshots[0]).toMatchObject({
                version: 1,
                metadata: { deletedAt: null },
            });
        },
    );
});
