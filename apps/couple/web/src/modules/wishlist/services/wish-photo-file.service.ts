import 'server-only';
import type { GetWishPhotoFileUseCase } from '@cocooning/couple-client-business-logic/wishlist';
import { WishParamsRequestSchema } from '@cocooning/couple-contract/wishlist';
import {
    PHOTO_NOT_FOUND,
    type PhotoFileAnswer,
    toPhotoFileAnswer,
} from '@/shared/application/photo-file/photo-file-answer';

// R2: both partners read the photo; a wish of another couple, without photo or unknown answers 404.
export async function readWishPhotoFile(
    wishIdInput: unknown,
    useCase: GetWishPhotoFileUseCase,
): Promise<PhotoFileAnswer> {
    const params = WishParamsRequestSchema.safeParse({ wishId: wishIdInput });
    if (!params.success) return PHOTO_NOT_FOUND;
    return toPhotoFileAnswer(await useCase.execute(params.data.wishId));
}
