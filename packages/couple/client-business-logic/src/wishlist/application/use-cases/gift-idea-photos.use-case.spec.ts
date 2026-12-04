import { fail, ok } from '@cocooning/shared-kernel/utils';
import { ApiErrorCodeEnum } from '../../../shared/api-error';
import { FakeGiftIdeaPhotosGateway } from '../../../testing/fake-gift-idea-photos.gateway';
import { A_GIFT_IDEA } from '../../../testing/gift-ideas-fixtures';
import {
    A_WISH_PHOTO_FILE,
    A_WISH_PHOTO_UPLOAD,
} from '../../../testing/wishlist-fixtures';
import { GetGiftIdeaPhotoFileUseCase } from './get-gift-idea-photo-file.use-case';
import { RemoveGiftIdeaPhotoUseCase } from './remove-gift-idea-photo.use-case';
import { SetGiftIdeaPhotoFromLinkUseCase } from './set-gift-idea-photo-from-link.use-case';
import { SetGiftIdeaPhotoUseCase } from './set-gift-idea-photo.use-case';

const GIFT_IDEA_ID = A_GIFT_IDEA.giftIdeaId;
const IMAGE = 'https://shop.example/echarpe.jpg';
const UNREADABLE = {
    code: ApiErrorCodeEnum.VALIDATION_ERROR,
    message: 'Wish link unreadable',
    backendCode: 'WISH_LINK_UNREADABLE',
};

describe('Feature: the photo of a gift idea from the PWA (R14)', () => {
    let gateway: FakeGiftIdeaPhotosGateway;

    beforeEach(() => {
        gateway = new FakeGiftIdeaPhotosGateway();
    });

    it('sets the photo from the phone or from the image found', async () => {
        await expect(
            new SetGiftIdeaPhotoUseCase(gateway).execute(
                GIFT_IDEA_ID,
                A_WISH_PHOTO_UPLOAD,
            ),
        ).resolves.toEqual(ok(A_GIFT_IDEA));
        await new SetGiftIdeaPhotoFromLinkUseCase(gateway).execute(
            GIFT_IDEA_ID,
            IMAGE,
        );
        expect(gateway.calls).toEqual([
            {
                operation: 'upload',
                giftIdeaId: GIFT_IDEA_ID,
                photo: A_WISH_PHOTO_UPLOAD,
            },
            {
                operation: 'setFromLink',
                giftIdeaId: GIFT_IDEA_ID,
                request: { imageUrl: IMAGE },
            },
        ]);
    });

    it('reads and removes the photo', async () => {
        await expect(
            new GetGiftIdeaPhotoFileUseCase(gateway).execute(GIFT_IDEA_ID),
        ).resolves.toEqual(ok(A_WISH_PHOTO_FILE));
        await expect(
            new RemoveGiftIdeaPhotoUseCase(gateway).execute(GIFT_IDEA_ID),
        ).resolves.toEqual(ok(null));
        expect(gateway.calls.map(({ operation }) => operation)).toEqual([
            'getFile',
            'remove',
        ]);
    });

    it('returns an image that cannot become the photo unchanged', async () => {
        gateway.givenRefusal(UNREADABLE);
        await expect(
            new SetGiftIdeaPhotoFromLinkUseCase(gateway).execute(
                GIFT_IDEA_ID,
                IMAGE,
            ),
        ).resolves.toEqual(fail(UNREADABLE));
    });
});
