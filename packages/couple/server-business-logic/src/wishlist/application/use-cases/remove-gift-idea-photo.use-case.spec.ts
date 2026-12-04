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
    SECOND_ID,
} from '../../__tests__/fixtures/wishlist-test.data';

const PHOTO_KEY = `${COUPLE_ID}/gift-idea-photos/${SECOND_ID}`;

describe('Feature: the author removes the photo of their idea (R14, R16)', () => {
    let ctx: GiftIdeaTestContext;

    beforeEach(() => {
        ctx = new GiftIdeaTestContext();
        ctx.givenGiftIdeaOf(AS_A);
    });
    afterEach(() => WishId.resetForTests());

    const givenPhoto = () =>
        ctx
            .setGiftIdeaPhotoUseCase()
            .execute(AS_A, { giftIdeaId: FIRST_ID, content: JPEG_PHOTO });

    const removePhoto = (context: ExecutionContext = AS_A) =>
        ctx
            .removeGiftIdeaPhotoUseCase()
            .execute(context, { giftIdeaId: FIRST_ID });

    it('forgets the photo, then deletes its file', async () => {
        await givenPhoto();
        await removePhoto();
        expect(ctx.giftIdeaRepository.storedSnapshots[0]).toMatchObject({
            photo: null,
            version: 3,
        });
        await expect(ctx.fileStorage.read(PHOTO_KEY)).resolves.toBeNull();
    });

    it('answers GIFT_IDEA_PHOTO_NOT_FOUND for an idea without photo', async () => {
        await expect(removePhoto()).rejects.toMatchObject({
            code: WishlistExceptionCodeEnum.GIFT_IDEA_PHOTO_NOT_FOUND,
        });
    });

    it.each([
        ['the partner', AS_B],
        ['another couple', AS_STRANGER],
    ])(
        'answers %s GIFT_IDEA_NOT_FOUND and keeps the photo',
        async (_label, context) => {
            await givenPhoto();
            await expect(removePhoto(context)).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.GIFT_IDEA_NOT_FOUND,
            });
            await expect(
                ctx.fileStorage.read(PHOTO_KEY),
            ).resolves.toMatchObject({ content: JPEG_PHOTO });
        },
    );
});
