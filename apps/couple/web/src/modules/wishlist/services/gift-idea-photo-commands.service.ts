import 'server-only';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type {
    SetGiftIdeaPhotoFromLinkUseCase,
    SetGiftIdeaPhotoUseCase,
} from '@cocooning/couple-client-business-logic/wishlist';
import { WebAddressSchema } from '@cocooning/couple-contract/wishlist';
import { fail, type Result } from '@cocooning/shared-kernel/utils';
import { actOnGiftIdea } from './gift-idea-commands.service';
import { invalidInput } from './wish-commands.service';
import { toWishPhotoUpload } from './wish-photo-commands.service';

// R14: the photo picked on the phone, after the idea is saved; checked again like the photo of a wish.
export async function uploadGiftIdeaPhoto(
    giftIdeaIdInput: unknown,
    photo: unknown,
    useCase: SetGiftIdeaPhotoUseCase,
): Promise<Result<null, ApiError>> {
    const upload = await toWishPhotoUpload(photo);
    if (!upload.success) return upload;
    return actOnGiftIdea(giftIdeaIdInput, (giftIdeaId) =>
        useCase.execute(giftIdeaId, upload.value),
    );
}

// R14, R3: the image « Remplir » found, kept once the idea is saved.
export async function setGiftIdeaPhotoFromLink(
    giftIdeaIdInput: unknown,
    imageUrlInput: unknown,
    useCase: SetGiftIdeaPhotoFromLinkUseCase,
): Promise<Result<null, ApiError>> {
    const imageUrl = WebAddressSchema.safeParse(imageUrlInput);
    if (!imageUrl.success) return fail(invalidInput('Invalid image address'));
    return actOnGiftIdea(giftIdeaIdInput, (giftIdeaId) =>
        useCase.execute(giftIdeaId, imageUrl.data),
    );
}
