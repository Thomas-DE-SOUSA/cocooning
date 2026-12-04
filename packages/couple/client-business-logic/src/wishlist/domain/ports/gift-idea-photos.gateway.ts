import type {
    GiftIdeaResponse,
    SetWishPhotoFromLinkRequest,
} from '@cocooning/couple-contract/wishlist';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { WishPhotoFile } from '../models/wish-photo-file';
import type { WishPhotoUpload } from '../models/wish-photo-upload';

// R14: the photo of an idea, shaped like the photo of a wish; « Remplir » stays WishPhotosGateway.previewLink.
export abstract class GiftIdeaPhotosGateway {
    abstract upload(
        giftIdeaId: string,
        photo: WishPhotoUpload,
    ): Promise<Result<GiftIdeaResponse, ApiError>>;
    abstract setFromLink(
        giftIdeaId: string,
        request: SetWishPhotoFromLinkRequest,
    ): Promise<Result<GiftIdeaResponse, ApiError>>;
    abstract remove(giftIdeaId: string): Promise<Result<null, ApiError>>;
    abstract getFile(
        giftIdeaId: string,
    ): Promise<Result<WishPhotoFile, ApiError>>;
}
