import 'server-only';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type {
    PreviewWishLinkUseCase,
    SetWishPhotoFromLinkUseCase,
    SetWishPhotoUseCase,
    WishPhotoUpload,
} from '@cocooning/couple-client-business-logic/wishlist';
import {
    WebAddressSchema,
    type WishLinkPreviewResponse,
} from '@cocooning/couple-contract/wishlist';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';
import { presentWishPhotoRefusalKey } from '../presenters/wish-photo-check.presenter';
import { actOnWish, invalidInput } from './wish-commands.service';

// core-frontend.md rule 14, R2: the size is checked again on the server; the API reads the format in the bytes.
export async function toWishPhotoUpload(
    photo: unknown,
): Promise<Result<WishPhotoUpload, ApiError>> {
    if (!(photo instanceof File)) return fail(invalidInput('Missing photo'));
    if (presentWishPhotoRefusalKey(photo.size) !== null) {
        return fail(invalidInput('Invalid photo size'));
    }
    return ok({
        bytes: new Uint8Array(await photo.arrayBuffer()),
        contentType: photo.type,
        fileName: photo.name,
    });
}

// R2: the photo picked on the phone, after the wish is saved.
export async function uploadWishPhoto(
    wishIdInput: unknown,
    photo: unknown,
    useCase: SetWishPhotoUseCase,
): Promise<Result<null, ApiError>> {
    const upload = await toWishPhotoUpload(photo);
    if (!upload.success) return upload;
    return actOnWish(wishIdInput, (wishId) =>
        useCase.execute(wishId, upload.value),
    );
}

// R3: the image « Remplir » found, kept once the wish is saved.
export async function setWishPhotoFromLink(
    wishIdInput: unknown,
    imageUrlInput: unknown,
    useCase: SetWishPhotoFromLinkUseCase,
): Promise<Result<null, ApiError>> {
    const imageUrl = WebAddressSchema.safeParse(imageUrlInput);
    if (!imageUrl.success) return fail(invalidInput('Invalid image address'));
    return actOnWish(wishIdInput, (wishId) =>
        useCase.execute(wishId, imageUrl.data),
    );
}

// R3: « Remplir » reads the page of the link; nothing is saved.
export async function previewWishLink(
    urlInput: unknown,
    useCase: PreviewWishLinkUseCase,
): Promise<Result<WishLinkPreviewResponse, ApiError>> {
    const url = WebAddressSchema.safeParse(urlInput);
    if (!url.success) return fail(invalidInput('Invalid link'));
    return useCase.execute(url.data);
}
