import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { InstantPhotoContentTypeEnum } from '@cocooning/couple-shared-kernel/enums';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { Wish } from '../../domain/models/wish.aggregate';
import { WishId } from '../../domain/value-objects/wish-id.vo';
import { WishlistTestContext } from '../../__tests__/fixtures/wishlist-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    COUPLE_ID,
    JPEG_PHOTO,
    PNG_PHOTO,
    idOf,
} from '../../__tests__/fixtures/wishlist-test.data';

const UNKNOWN_BYTES = new Uint8Array([1, 2, 3]);

describe('Feature: read the photo of a wish (R1, R2)', () => {
    let ctx: WishlistTestContext;
    let wish: Wish;

    beforeEach(() => {
        ctx = new WishlistTestContext();
        wish = ctx.givenWishOf(AS_A);
    });
    afterEach(() => WishId.resetForTests());

    const givenPhoto = () =>
        ctx
            .setWishPhotoUseCase()
            .execute(AS_A, { wishId: wish.id.getValue(), content: JPEG_PHOTO });

    const read = (context: ExecutionContext) =>
        ctx
            .getWishPhotoFileUseCase()
            .execute(context, { wishId: wish.id.getValue() });

    describe('Scenario: both partners see the card', () => {
        it.each([
            ['the author', AS_A],
            ['the partner', AS_B],
        ])(
            'gives %s the bytes and the type read when it was stored',
            async (_label, context) => {
                await givenPhoto();
                await expect(read(context)).resolves.toEqual({
                    content: JPEG_PHOTO,
                    contentType: InstantPhotoContentTypeEnum.JPEG,
                });
            },
        );
    });

    describe('Scenario: platform decision 0024, the stored file was shrunk', () => {
        const givenPngThenStoredFile = async (content: Uint8Array) => {
            const { photoId } = await ctx.setWishPhotoUseCase().execute(AS_A, {
                wishId: wish.id.getValue(),
                content: PNG_PHOTO,
            });
            await ctx.fileStorage.store({
                key: `${COUPLE_ID}/wish-photos/${photoId}`,
                content,
                contentType: InstantPhotoContentTypeEnum.JPEG,
            });
        };

        it('types the bytes by their own signature', async () => {
            await givenPngThenStoredFile(JPEG_PHOTO);
            await expect(read(AS_B)).resolves.toEqual({
                content: JPEG_PHOTO,
                contentType: InstantPhotoContentTypeEnum.JPEG,
            });
        });

        it('keeps the type detected when stored for bytes no format names', async () => {
            await givenPngThenStoredFile(UNKNOWN_BYTES);
            await expect(read(AS_B)).resolves.toEqual({
                content: UNKNOWN_BYTES,
                contentType: InstantPhotoContentTypeEnum.PNG,
            });
        });
    });

    describe('Scenario: no photo to give', () => {
        it('answers WISH_PHOTO_NOT_FOUND for a wish without photo', async () => {
            await expect(read(AS_B)).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.WISH_PHOTO_NOT_FOUND,
            });
        });

        it('answers not found to another couple', async () => {
            await givenPhoto();
            await expect(read(AS_STRANGER)).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.WISH_NOT_FOUND,
            });
        });

        it('answers WISH_DATA_CORRUPTED when the file of the photo is gone', async () => {
            await givenPhoto();
            await ctx.fileStorage.delete(`${COUPLE_ID}/wish-photos/${idOf(4)}`);
            await expect(read(AS_A)).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.WISH_DATA_CORRUPTED,
            });
        });
    });
});
