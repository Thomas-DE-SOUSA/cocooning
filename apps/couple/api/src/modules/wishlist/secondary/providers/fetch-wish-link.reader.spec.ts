import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { FakeLoggerAdapter } from '@cocooning/shared-kernel/testing';
import { FetchWishLinkReader } from './fetch-wish-link.reader';
import {
    type FetchFunction,
    GuardedFetch,
    PublicAddressGuard,
} from '../../../../web-reading';
import { WISH_LINK_FAILURES } from './wish-link-failures';

const SHOP = 'https://shop.example/baskets';

const reader = (logger: FakeLoggerAdapter, answer: () => Response) => {
    const fetchFunction: FetchFunction = () => Promise.resolve(answer());
    const guard = new PublicAddressGuard(WISH_LINK_FAILURES, () =>
        Promise.resolve([{ address: '93.184.215.14' }]),
    );
    return new FetchWishLinkReader(
        new GuardedFetch(guard, 1000, WISH_LINK_FAILURES, fetchFunction),
        logger,
    );
};

describe('Feature: the fetch adapter of WishLinkReader (R3, decision 0061)', () => {
    let logger: FakeLoggerAdapter;

    beforeEach(() => {
        logger = new FakeLoggerAdapter();
    });

    it('previews an HTML page', async () => {
        const html = '<meta property="og:title" content="Baskets">';
        await expect(
            reader(
                logger,
                () =>
                    new Response(html, {
                        headers: { 'content-type': 'text/html; charset=utf-8' },
                    }),
            ).preview(SHOP),
        ).resolves.toEqual({
            title: 'Baskets',
            imageUrl: null,
            priceCents: null,
        });
        expect(logger.entries).toEqual([]);
    });

    it('answers WISH_LINK_UNREADABLE for a page that is not HTML, logged without the address', async () => {
        await expect(
            reader(
                logger,
                () =>
                    new Response('%PDF', {
                        headers: { 'content-type': 'application/pdf' },
                    }),
            ).preview(SHOP),
        ).rejects.toMatchObject({
            code: WishlistExceptionCodeEnum.WISH_LINK_UNREADABLE,
        });
        expect(JSON.stringify(logger.entries)).not.toContain('shop.example');
    });

    it('reads the bytes of an image', async () => {
        const bytes = new Uint8Array([0xff, 0xd8, 0xff]);
        await expect(
            reader(logger, () => new Response(bytes)).readImage(SHOP),
        ).resolves.toEqual(bytes);
    });

    it('turns a network failure into WISH_LINK_UNREADABLE, logged by its kind only', async () => {
        const failing = reader(logger, () => {
            throw new TypeError(`fetch failed for ${SHOP}`);
        });
        await expect(failing.readImage(SHOP)).rejects.toMatchObject({
            code: WishlistExceptionCodeEnum.WISH_LINK_UNREADABLE,
        });
        expect(logger.entries).toEqual([
            expect.objectContaining({
                message: 'A wish link could not be read',
                context: {
                    operation: 'readImage',
                    code: null,
                    failure: 'TypeError',
                },
            }),
        ]);
        expect(JSON.stringify(logger.entries)).not.toContain('shop.example');
    });
});
