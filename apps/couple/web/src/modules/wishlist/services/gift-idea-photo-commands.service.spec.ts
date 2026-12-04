/**
 * @jest-environment node
 */
import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import {
    A_GIFT_IDEA,
    FakeGiftIdeaPhotosGateway,
} from '@cocooning/couple-client-business-logic/testing';
import {
    SetGiftIdeaPhotoFromLinkUseCase,
    SetGiftIdeaPhotoUseCase,
} from '@cocooning/couple-client-business-logic/wishlist';
import { INSTANT_PHOTO_MAX_BYTES } from '@cocooning/couple-shared-kernel/limits';
import { ok } from '@cocooning/shared-kernel/utils';
import {
    setGiftIdeaPhotoFromLink,
    uploadGiftIdeaPhoto,
} from './gift-idea-photo-commands.service';

const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0]);
const IMAGE = 'https://shop.example/echarpe.jpg';

const codeOf = (result: { success: boolean; error?: { code: string } }) =>
    result.success ? null : result.error?.code;

describe('Feature: the photo of my idea sent by the server actions (R14)', () => {
    let gateway: FakeGiftIdeaPhotosGateway;

    beforeEach(() => {
        gateway = new FakeGiftIdeaPhotosGateway();
    });

    it('sends the bytes of the photo picked on the phone', async () => {
        const photo = new File([JPEG], 'echarpe.jpg', { type: 'image/jpeg' });

        const result = await uploadGiftIdeaPhoto(
            A_GIFT_IDEA.giftIdeaId,
            photo,
            new SetGiftIdeaPhotoUseCase(gateway),
        );

        expect(result).toEqual(ok(null));
        expect(gateway.calls).toEqual([
            {
                operation: 'upload',
                giftIdeaId: A_GIFT_IDEA.giftIdeaId,
                photo: {
                    bytes: JPEG,
                    contentType: 'image/jpeg',
                    fileName: 'echarpe.jpg',
                },
            },
        ]);
    });

    it('refuses a photo heavier than 10 MB, or no photo, without calling the API', async () => {
        const heavy = new File(
            [new Uint8Array(INSTANT_PHOTO_MAX_BYTES + 1)],
            'big.jpg',
        );
        const useCase = new SetGiftIdeaPhotoUseCase(gateway);

        expect(
            codeOf(
                await uploadGiftIdeaPhoto(
                    A_GIFT_IDEA.giftIdeaId,
                    heavy,
                    useCase,
                ),
            ),
        ).toBe(ApiErrorCodeEnum.VALIDATION_ERROR);
        expect(
            codeOf(
                await uploadGiftIdeaPhoto(A_GIFT_IDEA.giftIdeaId, 'x', useCase),
            ),
        ).toBe(ApiErrorCodeEnum.VALIDATION_ERROR);
        expect(gateway.calls).toEqual([]);
    });

    it('R3: keeps the image « Remplir » found, an http(s) address only', async () => {
        const useCase = new SetGiftIdeaPhotoFromLinkUseCase(gateway);

        expect(
            await setGiftIdeaPhotoFromLink(
                A_GIFT_IDEA.giftIdeaId,
                IMAGE,
                useCase,
            ),
        ).toEqual(ok(null));
        expect(
            codeOf(
                await setGiftIdeaPhotoFromLink(
                    A_GIFT_IDEA.giftIdeaId,
                    'file:///etc/passwd',
                    useCase,
                ),
            ),
        ).toBe(ApiErrorCodeEnum.VALIDATION_ERROR);
        expect(gateway.calls).toEqual([
            {
                operation: 'setFromLink',
                giftIdeaId: A_GIFT_IDEA.giftIdeaId,
                request: { imageUrl: IMAGE },
            },
        ]);
    });
});
