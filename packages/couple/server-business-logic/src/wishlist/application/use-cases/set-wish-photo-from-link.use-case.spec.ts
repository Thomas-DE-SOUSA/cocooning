import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { InstantPhotoContentTypeEnum } from '@cocooning/couple-shared-kernel/enums';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { WishlistException } from '../../domain/exceptions/wishlist.exception';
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
    PNG_PHOTO,
    SHOP_IMAGE,
    idOf,
} from '../../__tests__/fixtures/wishlist-test.data';

const fileKeyOf = (photoId: string): string =>
    `${COUPLE_ID}/wish-photos/${photoId}`;

describe('Feature: the photo « Remplir » found is stored with the card (R3, decision 0061)', () => {
    let ctx: WishlistTestContext;
    let wish: Wish;

    beforeEach(() => {
        ctx = new WishlistTestContext();
        wish = ctx.givenWishOf(AS_A);
        ctx.wishLinkReader.givenImage(SHOP_IMAGE, JPEG_PHOTO);
    });
    afterEach(() => WishId.resetForTests());

    const setFromLink = (
        imageUrl: string = SHOP_IMAGE,
        context: ExecutionContext = AS_A,
    ) =>
        ctx
            .setWishPhotoFromLinkUseCase()
            .execute(context, { wishId: wish.id.getValue(), imageUrl });

    describe('Scenario: the image can be read', () => {
        it('downloads it once, stores it as a photo of the wish and returns the wish', async () => {
            const view = await setFromLink();
            expect(view).toMatchObject({ isOwner: true, photoId: idOf(4) });
            expect(ctx.wishLinkReader.readAddresses).toEqual([SHOP_IMAGE]);
            await expect(
                ctx.fileStorage.read(fileKeyOf(idOf(4))),
            ).resolves.toMatchObject({
                content: JPEG_PHOTO,
                contentType: InstantPhotoContentTypeEnum.JPEG,
            });
            expect(ctx.wishRepository.storedSnapshots[0]?.version).toBe(2);
            expect(ctx.eventPublisher.published).toHaveLength(1);
        });

        it('replaces a photo of the phone and deletes its file', async () => {
            const first = await ctx.setWishPhotoUseCase().execute(AS_A, {
                wishId: wish.id.getValue(),
                content: PNG_PHOTO,
            });
            await setFromLink();
            await expect(
                ctx.fileStorage.read(fileKeyOf(first.photoId ?? '')),
            ).resolves.toBeNull();
        });
    });

    describe('Scenario: the image cannot become the photo, and the card stays as it was', () => {
        const expectUnchanged = () => {
            expect(ctx.wishRepository.storedSnapshots[0]).toMatchObject({
                photo: null,
                version: 1,
            });
            expect(ctx.eventPublisher.published).toEqual([]);
        };

        it('lets the refusal of the reader through, such as WISH_LINK_FORBIDDEN', async () => {
            ctx.wishLinkReader.failWith(
                new WishlistException({
                    code: WishlistExceptionCodeEnum.WISH_LINK_FORBIDDEN,
                    message: 'Address not allowed',
                }),
            );
            await expect(
                setFromLink('http://intranet.example/a.jpg'),
            ).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.WISH_LINK_FORBIDDEN,
            });
            expectUnchanged();
        });

        it('refuses bytes that are not a photo with WISH_PHOTO_INVALID', async () => {
            ctx.wishLinkReader.givenImage(SHOP_IMAGE, GIF_IMAGE);
            await expect(setFromLink()).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.WISH_PHOTO_INVALID,
            });
            expectUnchanged();
        });
    });

    describe('Scenario: only the author makes the API read an address', () => {
        it('refuses the partner with WISH_RESERVED_TO_OWNER without reading the address', async () => {
            await expect(setFromLink(SHOP_IMAGE, AS_B)).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.WISH_RESERVED_TO_OWNER,
            });
            expect(ctx.wishLinkReader.readAddresses).toEqual([]);
        });

        it('answers not found to another couple without reading the address', async () => {
            await expect(
                setFromLink(SHOP_IMAGE, AS_STRANGER),
            ).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.WISH_NOT_FOUND,
            });
            expect(ctx.wishLinkReader.readAddresses).toEqual([]);
        });
    });
});
