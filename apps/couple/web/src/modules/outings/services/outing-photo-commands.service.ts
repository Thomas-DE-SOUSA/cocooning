import 'server-only';
import type {
    OutingPhotoUpload,
    PreviewOutingLinkUseCase,
    SetOutingMemoryPhotoUseCase,
    SetOutingPhotoFromLinkUseCase,
    SetOutingPhotoUseCase,
} from '@cocooning/couple-client-business-logic/outings';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import {
    type OutingLinkPreviewResponse,
    OutingMemoryParamsRequestSchema,
    OutingWebAddressSchema,
} from '@cocooning/couple-contract/outings';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';
import { presentOutingPhotoRefusalKey } from '../presenters/outing-photo-check.presenter';
import { actOnOuting, invalidInput } from './outing-commands.service';

// core-frontend.md rule 14, R3: the size is checked again on the server; the API reads the format in the bytes.
export async function toOutingPhotoUpload(
    photo: unknown,
): Promise<Result<OutingPhotoUpload, ApiError>> {
    if (!(photo instanceof File)) return fail(invalidInput('Missing photo'));
    if (presentOutingPhotoRefusalKey(photo.size) !== null) {
        return fail(invalidInput('Invalid photo size'));
    }
    return ok({
        bytes: new Uint8Array(await photo.arrayBuffer()),
        contentType: photo.type,
        fileName: photo.name,
    });
}

// R3: the photo picked on the phone, after the date is saved.
export async function uploadOutingPhoto(
    outingIdInput: unknown,
    photo: unknown,
    useCase: SetOutingPhotoUseCase,
): Promise<Result<null, ApiError>> {
    const upload = await toOutingPhotoUpload(photo);
    if (!upload.success) return upload;
    return actOnOuting(outingIdInput, (outingId) =>
        useCase.execute(outingId, upload.value),
    );
}

// R6: the image « Remplir » found, kept once the date is saved.
export async function setOutingPhotoFromLink(
    outingIdInput: unknown,
    imageUrlInput: unknown,
    useCase: SetOutingPhotoFromLinkUseCase,
): Promise<Result<null, ApiError>> {
    const imageUrl = OutingWebAddressSchema.safeParse(imageUrlInput);
    if (!imageUrl.success) return fail(invalidInput('Invalid image address'));
    return actOnOuting(outingIdInput, (outingId) =>
        useCase.execute(outingId, imageUrl.data),
    );
}

// R6: « Remplir » reads the page of the link; nothing is saved.
export async function previewOutingLink(
    urlInput: unknown,
    useCase: PreviewOutingLinkUseCase,
): Promise<Result<OutingLinkPreviewResponse, ApiError>> {
    const url = OutingWebAddressSchema.safeParse(urlInput);
    if (!url.success) return fail(invalidInput('Invalid link'));
    return useCase.execute(url.data);
}

// R12: the photo of the memory « On l'a fait » just added.
export async function uploadOutingMemoryPhoto(
    outingIdInput: unknown,
    outingMemoryIdInput: unknown,
    photo: unknown,
    useCase: SetOutingMemoryPhotoUseCase,
): Promise<Result<null, ApiError>> {
    const params = OutingMemoryParamsRequestSchema.safeParse({
        outingId: outingIdInput,
        outingMemoryId: outingMemoryIdInput,
    });
    if (!params.success) return fail(invalidInput('Invalid memory id'));
    const upload = await toOutingPhotoUpload(photo);
    if (!upload.success) return upload;
    const set = await useCase.execute(
        params.data.outingId,
        params.data.outingMemoryId,
        upload.value,
    );
    return set.success ? ok(null) : set;
}
