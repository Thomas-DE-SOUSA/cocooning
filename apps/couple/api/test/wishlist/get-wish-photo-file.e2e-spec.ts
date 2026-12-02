import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import type { TestFileResponse } from '../shared/app/test-client';
import { WishlistTestApp } from './wishlist-test-app';
import {
    PARTNER_A,
    PARTNER_B,
    PNG_PHOTO,
    STRANGER,
    UNKNOWN_WISH_ID,
} from './wishlist-test-data';

const refusalOf = (response: TestFileResponse) => ({
    status: response.status,
    body: JSON.parse(new TextDecoder().decode(response.bytes)) as unknown,
});

describe('Feature: both partners read the photo of a wish (R1, R2)', () => {
    const wishlist = new WishlistTestApp();

    beforeAll(() => wishlist.start());
    afterAll(() => wishlist.stop());
    beforeEach(() => wishlist.reset());

    it.each([
        ['the author', PARTNER_A],
        ['the partner', PARTNER_B],
    ])(
        'gives %s the bytes with the type read when it was stored',
        async (_label, reader) => {
            const wishId = await wishlist.createdId(PARTNER_A);
            await wishlist.uploadPhoto(PARTNER_A, wishId, PNG_PHOTO);
            expect(await wishlist.photo(reader, wishId)).toEqual({
                status: 200,
                contentType: 'image/png',
                bytes: PNG_PHOTO,
            });
        },
    );

    it('answers 404 WISH_PHOTO_NOT_FOUND for a wish without photo', async () => {
        const wishId = await wishlist.createdId(PARTNER_A);
        expect(refusalOf(await wishlist.photo(PARTNER_B, wishId))).toEqual({
            status: 404,
            body: {
                status: 404,
                code: WishlistExceptionCodeEnum.WISH_PHOTO_NOT_FOUND,
                message: 'The wish has no photo',
                context: null,
            },
        });
    });

    it.each([
        ['another couple', STRANGER, 'photographed'],
        ['an unknown wish', PARTNER_A, UNKNOWN_WISH_ID],
    ])('answers 404 WISH_NOT_FOUND to %s', async (_label, reader, which) => {
        const wishId = await wishlist.createdId(PARTNER_A);
        await wishlist.uploadPhoto(PARTNER_A, wishId);
        const asked = which === 'photographed' ? wishId : which;
        expect(refusalOf(await wishlist.photo(reader, asked))).toEqual({
            status: 404,
            body: {
                status: 404,
                code: WishlistExceptionCodeEnum.WISH_NOT_FOUND,
                message: 'Wish not found',
                context: null,
            },
        });
    });

    it('answers 401 without a session', async () => {
        const wishId = await wishlist.createdId(PARTNER_A);
        await wishlist.uploadPhoto(PARTNER_A, wishId);
        const response = await wishlist
            .unauthenticated()
            .getFile(
                ApiRouterEnum.WISH_PHOTO_FILE_GET.replace(':wishId', wishId),
            );
        expect(response.status).toBe(401);
    });
});
