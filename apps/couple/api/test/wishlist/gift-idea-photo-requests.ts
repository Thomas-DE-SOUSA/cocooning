import { WISH_PHOTO_FORM_FIELD } from '@cocooning/couple-contract/wishlist';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import type { TestFileResponse, TestResponse } from '../shared/app/test-client';
import { WishLabelRequests } from './wish-label-requests';
import { JPEG_PHOTO } from './wishlist-test-data';

const withIdea = (route: string, giftIdeaId: string): string =>
    route.replace(':giftIdeaId', giftIdeaId);

const photoForm = (bytes: Uint8Array): FormData => {
    const form = new FormData();
    form.append(
        WISH_PHOTO_FORM_FIELD,
        new Blob([bytes], { type: 'image/jpeg' }),
        'photo',
    );
    return form;
};

// One method per route of the photo of a gift idea (decision 0067).
export abstract class GiftIdeaPhotoRequests extends WishLabelRequests {
    uploadIdeaPhoto(
        userId: string,
        giftIdeaId: string,
        bytes: Uint8Array = JPEG_PHOTO,
    ): Promise<TestResponse> {
        return this.as(userId).putForm(
            withIdea(ApiRouterEnum.GIFT_IDEA_PHOTO_UPLOAD, giftIdeaId),
            photoForm(bytes),
        );
    }

    setIdeaPhotoFromLink(
        userId: string,
        giftIdeaId: string,
        imageUrl: string,
    ): Promise<TestResponse> {
        return this.as(userId).put(
            withIdea(ApiRouterEnum.GIFT_IDEA_PHOTO_FROM_LINK, giftIdeaId),
            { imageUrl },
        );
    }

    ideaPhoto(userId: string, giftIdeaId: string): Promise<TestFileResponse> {
        return this.as(userId).getFile(
            withIdea(ApiRouterEnum.GIFT_IDEA_PHOTO_FILE_GET, giftIdeaId),
        );
    }

    removeIdeaPhoto(userId: string, giftIdeaId: string): Promise<TestResponse> {
        return this.as(userId).delete(
            withIdea(ApiRouterEnum.GIFT_IDEA_PHOTO_REMOVE, giftIdeaId),
        );
    }
}
