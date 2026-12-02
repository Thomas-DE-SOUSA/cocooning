import { GetWishPhotoFileUseCase } from '@cocooning/couple-client-business-logic/wishlist';
import {
    A_WISH,
    A_WISH_PHOTO_FILE,
    FakeWishPhotosGateway,
} from '@cocooning/couple-client-business-logic/testing';
import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import { readWishPhotoFile } from './wish-photo-file.service';

describe('Feature: the photo of a wish served by the PWA (R2)', () => {
    let gateway: FakeWishPhotosGateway;
    const read = (id: unknown) =>
        readWishPhotoFile(id, new GetWishPhotoFileUseCase(gateway));

    beforeEach(() => {
        gateway = new FakeWishPhotosGateway();
    });

    it('gives the bytes of the photo', async () => {
        expect(await read(A_WISH.wishId)).toEqual({
            found: true,
            ...A_WISH_PHOTO_FILE,
        });
    });

    it('answers 404 to a wish without photo', async () => {
        gateway.givenRefusal({
            code: ApiErrorCodeEnum.NOT_FOUND,
            message: 'No photo',
            backendCode: 'WISH_PHOTO_NOT_FOUND',
        });

        expect(await read(A_WISH.wishId)).toEqual({
            found: false,
            status: 404,
        });
    });

    it('answers 404 to an id that is no wish id, without calling the API', async () => {
        expect(await read('../notes')).toEqual({ found: false, status: 404 });
        expect(gateway.calls).toEqual([]);
    });
});
