import 'server-only';
import type { GetGiftIdeaPhotoFileUseCase } from '@cocooning/couple-client-business-logic/wishlist';
import { GiftIdeaParamsRequestSchema } from '@cocooning/couple-contract/wishlist';
import {
    PHOTO_NOT_FOUND,
    type PhotoFileAnswer,
    toPhotoFileAnswer,
} from '@/shared/application/photo-file/photo-file-answer';

// R13, R14: only the author reads the photo of her idea; the other partner, an idea without photo or unknown answers 404.
export async function readGiftIdeaPhotoFile(
    giftIdeaIdInput: unknown,
    useCase: GetGiftIdeaPhotoFileUseCase,
): Promise<PhotoFileAnswer> {
    const params = GiftIdeaParamsRequestSchema.safeParse({
        giftIdeaId: giftIdeaIdInput,
    });
    if (!params.success) return PHOTO_NOT_FOUND;
    return toPhotoFileAnswer(await useCase.execute(params.data.giftIdeaId));
}
