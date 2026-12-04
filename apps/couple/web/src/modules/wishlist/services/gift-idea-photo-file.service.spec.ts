import { GetGiftIdeaPhotoFileUseCase } from '@cocooning/couple-client-business-logic/wishlist';
import {
    A_GIFT_IDEA,
    A_WISH_PHOTO_FILE,
    FakeGiftIdeaPhotosGateway,
} from '@cocooning/couple-client-business-logic/testing';
import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import { readGiftIdeaPhotoFile } from './gift-idea-photo-file.service';

describe('Feature: the photo of my gift idea served by the PWA (R13, R14)', () => {
    let gateway: FakeGiftIdeaPhotosGateway;
    const read = (id: unknown) =>
        readGiftIdeaPhotoFile(id, new GetGiftIdeaPhotoFileUseCase(gateway));

    beforeEach(() => {
        gateway = new FakeGiftIdeaPhotosGateway();
    });

    it('gives the bytes of the photo to its author', async () => {
        expect(await read(A_GIFT_IDEA.giftIdeaId)).toEqual({
            found: true,
            ...A_WISH_PHOTO_FILE,
        });
    });

    it('answers 404 to the other partner, as to an unknown idea', async () => {
        gateway.givenRefusal({
            code: ApiErrorCodeEnum.NOT_FOUND,
            message: 'Not found',
            backendCode: 'GIFT_IDEA_NOT_FOUND',
        });

        expect(await read(A_GIFT_IDEA.giftIdeaId)).toEqual({
            found: false,
            status: 404,
        });
    });

    it('answers 404 to an id that is no idea id, without calling the API', async () => {
        expect(await read('../wishes')).toEqual({ found: false, status: 404 });
        expect(gateway.calls).toEqual([]);
    });
});
