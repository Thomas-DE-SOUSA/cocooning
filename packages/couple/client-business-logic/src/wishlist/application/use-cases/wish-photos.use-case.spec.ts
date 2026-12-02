import { fail, ok } from '@cocooning/shared-kernel/utils';
import { ApiErrorCodeEnum } from '../../../shared/api-error';
import { FakeWishPhotosGateway } from '../../../testing/fake-wish-photos.gateway';
import {
    A_WISH,
    A_WISH_LINK_PREVIEW,
    A_WISH_PHOTO_FILE,
    A_WISH_PHOTO_UPLOAD,
} from '../../../testing/wishlist-fixtures';
import { GetWishPhotoFileUseCase } from './get-wish-photo-file.use-case';
import { PreviewWishLinkUseCase } from './preview-wish-link.use-case';
import { RemoveWishPhotoUseCase } from './remove-wish-photo.use-case';
import { SetWishPhotoFromLinkUseCase } from './set-wish-photo-from-link.use-case';
import { SetWishPhotoUseCase } from './set-wish-photo.use-case';

const WISH_ID = A_WISH.wishId;
const LINK = 'https://shop.example/pull';
const IMAGE = 'https://shop.example/pull.jpg';
const UNREADABLE = {
    code: ApiErrorCodeEnum.VALIDATION_ERROR,
    message: 'Wish link unreadable',
    backendCode: 'WISH_LINK_UNREADABLE',
};

describe('Feature: the photo of a wish and « Remplir » from the PWA', () => {
    let gateway: FakeWishPhotosGateway;

    beforeEach(() => {
        gateway = new FakeWishPhotosGateway();
    });

    it('previews a link without saving anything (R3)', async () => {
        await expect(
            new PreviewWishLinkUseCase(gateway).execute(LINK),
        ).resolves.toEqual(ok(A_WISH_LINK_PREVIEW));
        expect(gateway.calls).toEqual([
            { operation: 'previewLink', request: { url: LINK } },
        ]);
    });

    it('sets the photo from the phone or from the image found (R2, R3)', async () => {
        await expect(
            new SetWishPhotoUseCase(gateway).execute(
                WISH_ID,
                A_WISH_PHOTO_UPLOAD,
            ),
        ).resolves.toEqual(ok(A_WISH));
        await new SetWishPhotoFromLinkUseCase(gateway).execute(WISH_ID, IMAGE);
        expect(gateway.calls).toEqual([
            {
                operation: 'upload',
                wishId: WISH_ID,
                photo: A_WISH_PHOTO_UPLOAD,
            },
            {
                operation: 'setFromLink',
                wishId: WISH_ID,
                request: { imageUrl: IMAGE },
            },
        ]);
    });

    it('reads and removes the photo (R2)', async () => {
        await expect(
            new GetWishPhotoFileUseCase(gateway).execute(WISH_ID),
        ).resolves.toEqual(ok(A_WISH_PHOTO_FILE));
        await expect(
            new RemoveWishPhotoUseCase(gateway).execute(WISH_ID),
        ).resolves.toEqual(ok(null));
        expect(gateway.calls.map(({ operation }) => operation)).toEqual([
            'getFile',
            'remove',
        ]);
    });

    it('returns an image that cannot become the photo unchanged (R3)', async () => {
        gateway.givenRefusal(UNREADABLE);
        await expect(
            new SetWishPhotoFromLinkUseCase(gateway).execute(WISH_ID, IMAGE),
        ).resolves.toEqual(fail(UNREADABLE));
    });
});
