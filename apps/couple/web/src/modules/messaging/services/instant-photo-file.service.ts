import 'server-only';
import type { GetInstantPhotoFileUseCase } from '@cocooning/couple-client-business-logic/messaging';
import { InstantPhotoParamsRequestSchema } from '@cocooning/couple-contract/messaging';
import {
    PHOTO_NOT_FOUND,
    type PhotoFileAnswer,
    toPhotoFileAnswer,
} from '@/shared/application/photo-file/photo-file-answer';

// R9: a hidden photo of the day, a withdrawn or unknown one, all answer 404; only a refused session answers 401.
export async function readInstantPhotoFile(
    instantPhotoIdInput: unknown,
    useCase: GetInstantPhotoFileUseCase,
): Promise<PhotoFileAnswer> {
    const params = InstantPhotoParamsRequestSchema.safeParse({
        instantPhotoId: instantPhotoIdInput,
    });
    if (!params.success) return PHOTO_NOT_FOUND;
    return toPhotoFileAnswer(await useCase.execute(params.data.instantPhotoId));
}
