import { WISH_PHOTO_FORM_FIELD } from '@cocooning/couple-contract/wishlist';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import type { TestFileResponse, TestResponse } from '../shared/app/test-client';
import { WishLabelRequests } from './wish-label-requests';
import { JPEG_PHOTO } from './wishlist-test-data';

const withWish = (route: string, wishId: string): string =>
    route.replace(':wishId', wishId);

const photoForm = (bytes: Uint8Array): FormData => {
    const form = new FormData();
    form.append(
        WISH_PHOTO_FORM_FIELD,
        new Blob([bytes], { type: 'image/jpeg' }),
        'photo',
    );
    return form;
};

// One method per route of the photo of a wish and of « Remplir » (decision 0061).
export abstract class WishPhotoRequests extends WishLabelRequests {
    uploadPhoto(
        userId: string,
        wishId: string,
        bytes: Uint8Array = JPEG_PHOTO,
    ): Promise<TestResponse> {
        return this.as(userId).putForm(
            withWish(ApiRouterEnum.WISH_PHOTO_UPLOAD, wishId),
            photoForm(bytes),
        );
    }

    setPhotoFromLink(
        userId: string,
        wishId: string,
        imageUrl: string,
    ): Promise<TestResponse> {
        return this.as(userId).put(
            withWish(ApiRouterEnum.WISH_PHOTO_FROM_LINK, wishId),
            { imageUrl },
        );
    }

    photo(userId: string, wishId: string): Promise<TestFileResponse> {
        return this.as(userId).getFile(
            withWish(ApiRouterEnum.WISH_PHOTO_FILE_GET, wishId),
        );
    }

    removePhoto(userId: string, wishId: string): Promise<TestResponse> {
        return this.as(userId).delete(
            withWish(ApiRouterEnum.WISH_PHOTO_REMOVE, wishId),
        );
    }

    previewLink(userId: string, url: string): Promise<TestResponse> {
        return this.as(userId).post(ApiRouterEnum.WISH_LINK_PREVIEW, { url });
    }
}
