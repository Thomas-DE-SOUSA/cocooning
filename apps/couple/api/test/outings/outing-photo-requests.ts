import { OUTING_PHOTO_FORM_FIELD } from '@cocooning/couple-contract/outings';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import type { TestFileResponse, TestResponse } from '../shared/app/test-client';
import { OutingsRequests } from './outings-requests';
import { JPEG_PHOTO } from './outings-test-data';

const photoRoute = (
    route: string,
    outingId: string,
    outingMemoryId: string | null,
): string =>
    route
        .replace(':outingId', outingId)
        .replace(':outingMemoryId', outingMemoryId ?? '');

const photoForm = (bytes: Uint8Array): FormData => {
    const form = new FormData();
    form.append(
        OUTING_PHOTO_FORM_FIELD,
        new Blob([bytes], { type: 'image/jpeg' }),
        'photo',
    );
    return form;
};

// One method per route of the photos of a date and of its memories, and of « Remplir » (decision 0069); a memory id
// picks the memory.
export abstract class OutingPhotoRequests extends OutingsRequests {
    uploadPhoto(
        userId: string,
        outingId: string,
        bytes: Uint8Array = JPEG_PHOTO,
        outingMemoryId: string | null = null,
    ): Promise<TestResponse> {
        const route =
            outingMemoryId === null
                ? ApiRouterEnum.OUTING_PHOTO_UPLOAD
                : ApiRouterEnum.OUTING_MEMORY_PHOTO_UPLOAD;
        return this.as(userId).putForm(
            photoRoute(route, outingId, outingMemoryId),
            photoForm(bytes),
        );
    }

    photo(
        userId: string,
        outingId: string,
        outingMemoryId: string | null = null,
    ): Promise<TestFileResponse> {
        const route =
            outingMemoryId === null
                ? ApiRouterEnum.OUTING_PHOTO_FILE_GET
                : ApiRouterEnum.OUTING_MEMORY_PHOTO_FILE_GET;
        return this.as(userId).getFile(
            photoRoute(route, outingId, outingMemoryId),
        );
    }

    removePhoto(
        userId: string,
        outingId: string,
        outingMemoryId: string | null = null,
    ): Promise<TestResponse> {
        const route =
            outingMemoryId === null
                ? ApiRouterEnum.OUTING_PHOTO_REMOVE
                : ApiRouterEnum.OUTING_MEMORY_PHOTO_REMOVE;
        return this.as(userId).delete(
            photoRoute(route, outingId, outingMemoryId),
        );
    }

    setPhotoFromLink(
        userId: string,
        outingId: string,
        imageUrl: string,
    ): Promise<TestResponse> {
        return this.as(userId).put(
            ApiRouterEnum.OUTING_PHOTO_FROM_LINK.replace(':outingId', outingId),
            { imageUrl },
        );
    }

    previewLink(userId: string, url: string): Promise<TestResponse> {
        return this.as(userId).post(ApiRouterEnum.OUTING_LINK_PREVIEW, { url });
    }
}
