/**
 * @jest-environment node
 */
import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import {
    A_WISH,
    A_WISH_LINK_PREVIEW,
    FakeWishPhotosGateway,
} from '@cocooning/couple-client-business-logic/testing';
import {
    PreviewWishLinkUseCase,
    SetWishPhotoFromLinkUseCase,
    SetWishPhotoUseCase,
} from '@cocooning/couple-client-business-logic/wishlist';
import { INSTANT_PHOTO_MAX_BYTES } from '@cocooning/couple-shared-kernel/limits';
import { ok } from '@cocooning/shared-kernel/utils';
import {
    previewWishLink,
    setWishPhotoFromLink,
    uploadWishPhoto,
} from './wish-photo-commands.service';

const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0]);
const aPhoto = (bytes: Uint8Array<ArrayBuffer>) =>
    new File([bytes], 'pull.jpg', { type: 'image/jpeg' });

const codeOf = (result: { success: boolean; error?: { code: string } }) =>
    result.success ? null : result.error?.code;

describe('Feature: the photo of a wish sent by the server actions (R2, R3)', () => {
    let gateway: FakeWishPhotosGateway;

    beforeEach(() => {
        gateway = new FakeWishPhotosGateway();
    });

    it('sends the bytes of the photo picked on the phone', async () => {
        const result = await uploadWishPhoto(
            A_WISH.wishId,
            aPhoto(JPEG),
            new SetWishPhotoUseCase(gateway),
        );

        expect(result).toEqual(ok(null));
        expect(gateway.calls).toEqual([
            {
                operation: 'upload',
                wishId: A_WISH.wishId,
                photo: {
                    bytes: JPEG,
                    contentType: 'image/jpeg',
                    fileName: 'pull.jpg',
                },
            },
        ]);
    });

    it.each([
        ['no photo', 'not a file'],
        [
            'a photo too heavy',
            aPhoto(new Uint8Array(INSTANT_PHOTO_MAX_BYTES + 1)),
        ],
    ])('refuses %s without calling the API', async (_label, photo) => {
        const result = await uploadWishPhoto(
            A_WISH.wishId,
            photo,
            new SetWishPhotoUseCase(gateway),
        );

        expect(codeOf(result)).toBe(ApiErrorCodeEnum.VALIDATION_ERROR);
        expect(gateway.calls).toEqual([]);
    });

    it('keeps the image « Remplir » found, an http(s) address only', async () => {
        const useCase = new SetWishPhotoFromLinkUseCase(gateway);

        expect(
            await setWishPhotoFromLink(
                A_WISH.wishId,
                'https://shop.example/pull.jpg',
                useCase,
            ),
        ).toEqual(ok(null));
        expect(
            codeOf(
                await setWishPhotoFromLink(
                    A_WISH.wishId,
                    'file:///etc/passwd',
                    useCase,
                ),
            ),
        ).toBe(ApiErrorCodeEnum.VALIDATION_ERROR);
        expect(gateway.calls).toHaveLength(1);
    });

    it('reads the page of a link, and refuses what is no web address', async () => {
        const useCase = new PreviewWishLinkUseCase(gateway);

        expect(
            await previewWishLink('https://shop.example/pull', useCase),
        ).toEqual(ok(A_WISH_LINK_PREVIEW));
        expect(codeOf(await previewWishLink('pas un lien', useCase))).toBe(
            ApiErrorCodeEnum.VALIDATION_ERROR,
        );
        expect(gateway.calls).toHaveLength(1);
    });
});
