import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { InstantPhotoContentTypeEnum } from '@cocooning/couple-shared-kernel/enums';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { WishId } from '../../domain/value-objects/wish-id.vo';
import { GiftIdeaTestContext } from '../../__tests__/fixtures/gift-idea-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    COUPLE_ID,
    FIRST_ID,
    PNG_PHOTO,
    SECOND_ID,
} from '../../__tests__/fixtures/wishlist-test.data';

describe('Feature: read the photo of my idea (R13, R14)', () => {
    let ctx: GiftIdeaTestContext;

    beforeEach(() => {
        ctx = new GiftIdeaTestContext();
        ctx.givenGiftIdeaOf(AS_A);
    });
    afterEach(() => WishId.resetForTests());

    const givenPhoto = () =>
        ctx
            .setGiftIdeaPhotoUseCase()
            .execute(AS_A, { giftIdeaId: FIRST_ID, content: PNG_PHOTO });

    const read = (context: ExecutionContext = AS_A) =>
        ctx
            .getGiftIdeaPhotoFileUseCase()
            .execute(context, { giftIdeaId: FIRST_ID });

    it('returns the bytes and the type detected when the photo was stored', async () => {
        await givenPhoto();
        await expect(read()).resolves.toEqual({
            content: PNG_PHOTO,
            contentType: InstantPhotoContentTypeEnum.PNG,
        });
    });

    it('answers GIFT_IDEA_PHOTO_NOT_FOUND for an idea without photo', async () => {
        await expect(read()).rejects.toMatchObject({
            code: WishlistExceptionCodeEnum.GIFT_IDEA_PHOTO_NOT_FOUND,
        });
    });

    it('answers GIFT_IDEA_DATA_CORRUPTED when the file is gone', async () => {
        await givenPhoto();
        await ctx.fileStorage.delete(
            `${COUPLE_ID}/gift-idea-photos/${SECOND_ID}`,
        );
        await expect(read()).rejects.toMatchObject({
            code: WishlistExceptionCodeEnum.GIFT_IDEA_DATA_CORRUPTED,
        });
    });

    it.each([
        ['the partner', AS_B],
        ['another couple', AS_STRANGER],
    ])('answers %s GIFT_IDEA_NOT_FOUND (R13)', async (_label, context) => {
        await givenPhoto();
        await expect(read(context)).rejects.toMatchObject({
            code: WishlistExceptionCodeEnum.GIFT_IDEA_NOT_FOUND,
        });
    });
});
