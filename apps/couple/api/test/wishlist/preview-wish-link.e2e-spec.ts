import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { WishlistException } from '@cocooning/couple-server-business-logic/wishlist';
import { WishlistTestApp } from './wishlist-test-app';
import {
    ALONE,
    PARTNER_A,
    PARTNER_B,
    SHOP_IMAGE,
    SHOP_PAGE,
    refusal,
} from './wishlist-test-data';

describe('Feature: « Remplir » reads the page of a link and saves nothing (R3)', () => {
    const wishlist = new WishlistTestApp();

    beforeAll(() => wishlist.start());
    afterAll(() => wishlist.stop());
    beforeEach(() => wishlist.reset());

    it.each([
        ['the author of a future wish', PARTNER_A],
        ['the other partner', PARTNER_B],
    ])(
        'answers 200 to %s with the title, image and price of the page',
        async (_label, userId) => {
            wishlist.linkReader.givenPage(SHOP_PAGE, {
                title: 'Baskets',
                imageUrl: SHOP_IMAGE,
                priceCents: 12_990,
            });
            expect(await wishlist.previewLink(userId, SHOP_PAGE)).toEqual({
                status: 200,
                body: {
                    title: 'Baskets',
                    imageUrl: SHOP_IMAGE,
                    priceCents: 12_990,
                },
            });
            expect(await wishlist.prisma.includingDeleted.wish.count()).toBe(0);
            expect(
                await wishlist.prisma.includingDeleted.wishlistEvent.count(),
            ).toBe(0);
        },
    );

    it('answers nulls for a page that gives nothing', async () => {
        wishlist.linkReader.givenPage(SHOP_PAGE, {});
        expect((await wishlist.previewLink(PARTNER_A, SHOP_PAGE)).body).toEqual(
            {
                title: null,
                imageUrl: null,
                priceCents: null,
            },
        );
    });

    it('refuses an address that leads inside with 422 WISH_LINK_FORBIDDEN', async () => {
        expect(
            await wishlist.previewLink(PARTNER_A, 'http://intranet.example/'),
        ).toEqual(
            refusal(
                422,
                WishlistExceptionCodeEnum.WISH_LINK_FORBIDDEN,
                'The address may not be read',
            ),
        );
    });

    it('answers 422 WISH_LINK_UNREADABLE for a page that cannot be read', async () => {
        wishlist.linkReader.refuseWith(
            SHOP_PAGE,
            new WishlistException({
                code: WishlistExceptionCodeEnum.WISH_LINK_UNREADABLE,
                message: 'The address could not be read',
            }),
        );
        expect(await wishlist.previewLink(PARTNER_A, SHOP_PAGE)).toEqual(
            refusal(
                422,
                WishlistExceptionCodeEnum.WISH_LINK_UNREADABLE,
                'The address could not be read',
            ),
        );
    });

    it('refuses an address that is not http(s) with 422, before reading it', async () => {
        const response = await wishlist.previewLink(
            PARTNER_A,
            'file:///etc/passwd',
        );
        expect(response.status).toBe(422);
        expect(wishlist.linkReader.readAddresses).toEqual([]);
    });

    it('refuses a partner without a formed couple with 404 WISH_COUPLE_NOT_PAIRED', async () => {
        expect((await wishlist.previewLink(ALONE, SHOP_PAGE)).status).toBe(404);
        expect(wishlist.linkReader.readAddresses).toEqual([]);
    });
});
