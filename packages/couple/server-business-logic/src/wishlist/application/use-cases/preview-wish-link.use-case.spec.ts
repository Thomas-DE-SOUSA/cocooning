import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { WishlistException } from '../../domain/exceptions/wishlist.exception';
import { WishId } from '../../domain/value-objects/wish-id.vo';
import { WishlistTestContext } from '../../__tests__/fixtures/wishlist-test.context';
import {
    SHOP_IMAGE,
    SHOP_PAGE,
} from '../../__tests__/fixtures/wishlist-test.data';

describe('Feature: « Remplir » reads the page of the link (R3)', () => {
    let ctx: WishlistTestContext;

    beforeEach(() => {
        ctx = new WishlistTestContext();
    });
    afterEach(() => WishId.resetForTests());

    const preview = (url: string = SHOP_PAGE) =>
        ctx.previewWishLinkUseCase().execute({ url });

    describe('Scenario: the page gives a title, an image and a price', () => {
        it('prefills the card with them and saves nothing', async () => {
            ctx.wishLinkReader.givenPage(SHOP_PAGE, {
                title: ' Baskets ',
                imageUrl: SHOP_IMAGE,
                priceCents: 12_990,
            });
            await expect(preview()).resolves.toEqual({
                title: 'Baskets',
                imageUrl: SHOP_IMAGE,
                priceCents: 12_990,
            });
            expect(ctx.wishRepository.storedSnapshots).toEqual([]);
            expect(ctx.eventPublisher.published).toEqual([]);
        });

        it('leaves out a value the wish form would refuse', async () => {
            ctx.wishLinkReader.givenPage(SHOP_PAGE, { priceCents: -5 });
            await expect(preview()).resolves.toEqual({
                title: null,
                imageUrl: null,
                priceCents: null,
            });
        });
    });

    describe('Scenario: the page cannot be read', () => {
        it('lets WISH_LINK_UNREADABLE through', async () => {
            ctx.wishLinkReader.failWith(
                new WishlistException({
                    code: WishlistExceptionCodeEnum.WISH_LINK_UNREADABLE,
                    message: 'Page unreadable',
                }),
            );
            await expect(preview()).rejects.toMatchObject({
                code: WishlistExceptionCodeEnum.WISH_LINK_UNREADABLE,
            });
        });
    });
});
