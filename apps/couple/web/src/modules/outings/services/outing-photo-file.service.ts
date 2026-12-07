import 'server-only';
import type {
    GetOutingMemoryPhotoFileUseCase,
    GetOutingPhotoFileUseCase,
} from '@cocooning/couple-client-business-logic/outings';
import {
    OutingMemoryParamsRequestSchema,
    OutingParamsRequestSchema,
} from '@cocooning/couple-contract/outings';
import {
    PHOTO_NOT_FOUND,
    type PhotoFileAnswer,
    toPhotoFileAnswer,
} from '@/shared/application/photo-file/photo-file-answer';

// R1, R3: whoever sees the date reads its photo; a private date of the other, without photo or unknown answers 404.
export async function readOutingPhotoFile(
    outingIdInput: unknown,
    useCase: GetOutingPhotoFileUseCase,
): Promise<PhotoFileAnswer> {
    const params = OutingParamsRequestSchema.safeParse({
        outingId: outingIdInput,
    });
    if (!params.success) return PHOTO_NOT_FOUND;
    return toPhotoFileAnswer(await useCase.execute(params.data.outingId));
}

// R12: the photo of a memory follows the visibility of its date.
export async function readOutingMemoryPhotoFile(
    outingIdInput: unknown,
    outingMemoryIdInput: unknown,
    useCase: GetOutingMemoryPhotoFileUseCase,
): Promise<PhotoFileAnswer> {
    const params = OutingMemoryParamsRequestSchema.safeParse({
        outingId: outingIdInput,
        outingMemoryId: outingMemoryIdInput,
    });
    if (!params.success) return PHOTO_NOT_FOUND;
    return toPhotoFileAnswer(
        await useCase.execute(params.data.outingId, params.data.outingMemoryId),
    );
}
