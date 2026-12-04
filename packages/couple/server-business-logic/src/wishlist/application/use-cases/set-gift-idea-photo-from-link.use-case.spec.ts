import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { InstantPhotoContentTypeEnum } from '@cocooning/couple-shared-kernel/enums';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { WishlistException } from '../../domain/exceptions/wishlist.exception';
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
    PNG_PHOTO,
    SECOND_ID,
    SHOP_IMAGE,
    THIRD_ID,
} from '../../__tests__/fixtures/wishlist-test.data';

const fileKeyOf = (photoId: string): string =>
    `${COUPLE_ID}/gift-idea-photos/${photoId}`;

describe('Feature: the photo « Remplir » found is stored with the idea (R14, decision 0067)', () => {
    let ctx: GiftIdeaTestContext;

    beforeEach(() => {
        ctx = new GiftIdeaTestContext();
        ctx.givenGiftIdeaOf(AS_A);
        ctx.wishLinkReader.givenImage(SHOP_IMAGE, JPEG_PHOTO);
    });
    afterEach(() => WishId.resetForTests());

    const setFromLink = (
        imageUrl: string = SHOP_IMAGE,
        context: ExecutionContext = AS_A,
    ) =>
        ctx
            .setGiftIdeaPhotoFromLinkUseCase()
            .execute(context, { giftIdeaId: FIRST_ID, imageUrl });

    it('downloads the image once, stores it as the photo of the idea and returns the idea', async () => {
        await expect(setFromLink()).resolves.toMatchObject({
            photoId: SECOND_ID,
        });
        expect(ctx.wishLinkReader.readAddresses).toEqual([SHOP_IMAGE]);
        await expect(
            ctx.fileStorage.read(fileKeyOf(SECOND_ID)),
        ).resolves.toMatchObject({
            content: JPEG_PHOTO,
            contentType: InstantPhotoContentTypeEnum.JPEG,
        });
        expect(ctx.giftIdeaRepository.storedSnapshots[0]?.version).toBe(2);
    });

    it('replaces a photo of the phone and deletes its file', async () => {
        await ctx
            .setGiftIdeaPhotoUseCase()
            .execute(AS_A, { giftIdeaId: FIRST_ID, content: PNG_PHOTO });
        await expect(setFromLink()).resolves.toMatchObject({
            photoId: THIRD_ID,
        });
        await expect(
            ctx.fileStorage.read(fileKeyOf(SECOND_ID)),
        ).resolves.toBeNull();
    });

    it('refuses an image that is not a photo with WISH_PHOTO_INVALID', async () => {
        ctx.wishLinkReader.givenImage(SHOP_IMAGE, GIF_IMAGE);
        await expect(setFromLink()).rejects.toMatchObject({
            code: WishlistExceptionCodeEnum.WISH_PHOTO_INVALID,
        });
        expect(ctx.giftIdeaRepository.storedSnapshots[0]?.version).toBe(1);
    });

    it('lets the refusal of the reader through and changes nothing', async () => {
        ctx.wishLinkReader.failWith(
            new WishlistException({
                code: WishlistExceptionCodeEnum.WISH_LINK_FORBIDDEN,
                message: 'Forbidden address',
            }),
        );
        await expect(
            setFromLink('http://192.168.1.1/a.jpg'),
        ).rejects.toMatchObject({
            code: WishlistExceptionCodeEnum.WISH_LINK_FORBIDDEN,
        });
        expect(ctx.giftIdeaRepository.storedSnapshots[0]?.version).toBe(1);
    });

    it.each([
        ['the partner', AS_B],
        ['another couple', AS_STRANGER],
    ])(
        'answers %s GIFT_IDEA_NOT_FOUND without reading the address',
        async (_label, context) => {
            await expect(
                setFromLink(SHOP_IMAGE, context),
            ).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.GIFT_IDEA_NOT_FOUND,
            });
            expect(ctx.wishLinkReader.readAddresses).toEqual([]);
        },
    );
});
