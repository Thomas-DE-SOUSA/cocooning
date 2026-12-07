import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { FakeLoggerAdapter } from '@cocooning/shared-kernel/testing';
import {
    type FetchFunction,
    GuardedFetch,
    PublicAddressGuard,
} from '../../../../web-reading';
import { FetchOutingLinkReader } from './fetch-outing-link.reader';
import { OUTING_LINK_FAILURES } from './outing-link-failures';

const PLACE = 'https://damimmo.example/';

const reader = (
    logger: FakeLoggerAdapter,
    answer: () => Promise<Response>,
    address = '93.184.215.14',
) => {
    const fetchFunction: FetchFunction = () => answer();
    const guard = new PublicAddressGuard(OUTING_LINK_FAILURES, () =>
        Promise.resolve([{ address }]),
    );
    return new FetchOutingLinkReader(
        new GuardedFetch(guard, 1000, OUTING_LINK_FAILURES, fetchFunction),
        logger,
    );
};
const html = (body: string) => () =>
    Promise.resolve(
        new Response(body, {
            headers: { 'content-type': 'text/html; charset=utf-8' },
        }),
    );

describe('Feature: the fetch adapter of OutingLinkReader (R6, decision 0069)', () => {
    let logger: FakeLoggerAdapter;

    beforeEach(() => {
        logger = new FakeLoggerAdapter();
    });

    it('previews an HTML page', async () => {
        await expect(
            reader(
                logger,
                html('<meta property="og:title" content="Da Mimmo">'),
            ).preview(PLACE),
        ).resolves.toEqual({
            name: 'Da Mimmo',
            imageUrl: null,
            address: null,
            countryCode: null,
            priceRange: null,
        });
        expect(logger.entries).toEqual([]);
    });

    it('reads the bytes of an image', async () => {
        const bytes = new Uint8Array([0xff, 0xd8, 0xff]);
        await expect(
            reader(logger, () =>
                Promise.resolve(new Response(bytes)),
            ).readImage(`${PLACE}salle.jpg`),
        ).resolves.toEqual(bytes);
    });

    it('answers OUTING_LINK_UNREADABLE for a page that is not HTML, logged without the address', async () => {
        await expect(
            reader(logger, () =>
                Promise.resolve(
                    new Response('%PDF', {
                        headers: { 'content-type': 'application/pdf' },
                    }),
                ),
            ).preview(PLACE),
        ).rejects.toMatchObject({
            code: OutingsExceptionCodeEnum.OUTING_LINK_UNREADABLE,
        });
        expect(logger.entries).toEqual([
            {
                level: 'debug',
                message: 'An outing link could not be read',
                context: {
                    operation: 'preview',
                    code: OutingsExceptionCodeEnum.OUTING_LINK_UNREADABLE,
                    failure: 'OutingsException',
                },
            },
        ]);
    });

    it('answers OUTING_LINK_FORBIDDEN for an address that leads inside', async () => {
        await expect(
            reader(logger, html(''), '10.0.0.5').preview(PLACE),
        ).rejects.toMatchObject({
            code: OutingsExceptionCodeEnum.OUTING_LINK_FORBIDDEN,
        });
    });

    it('turns a network failure into OUTING_LINK_UNREADABLE', async () => {
        await expect(
            reader(logger, () =>
                Promise.reject(new TypeError('fetch failed')),
            ).readImage(PLACE),
        ).rejects.toMatchObject({
            code: OutingsExceptionCodeEnum.OUTING_LINK_UNREADABLE,
        });
        expect(logger.entries[0]?.context).toEqual({
            operation: 'readImage',
            code: null,
            failure: 'TypeError',
        });
    });

    it('refuses an image past INSTANT_PHOTO_MAX_BYTES with OUTING_PHOTO_TOO_LARGE', async () => {
        await expect(
            reader(logger, () =>
                Promise.resolve(
                    new Response('a', {
                        headers: { 'content-length': '999999999' },
                    }),
                ),
            ).readImage(PLACE),
        ).rejects.toMatchObject({
            code: OutingsExceptionCodeEnum.OUTING_PHOTO_TOO_LARGE,
        });
    });
});
