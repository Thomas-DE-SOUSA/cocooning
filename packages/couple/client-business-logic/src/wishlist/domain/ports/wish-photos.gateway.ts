import type {
    PreviewWishLinkRequest,
    SetWishPhotoFromLinkRequest,
    WishLinkPreviewResponse,
    WishResponse,
} from '@cocooning/couple-contract/wishlist';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { WishPhotoFile } from '../models/wish-photo-file';
import type { WishPhotoUpload } from '../models/wish-photo-upload';

// The photo of a wish (R2) and « Remplir » (R3), grouped as on the API side.
export abstract class WishPhotosGateway {
    abstract upload(
        wishId: string,
        photo: WishPhotoUpload,
    ): Promise<Result<WishResponse, ApiError>>;
    abstract setFromLink(
        wishId: string,
        request: SetWishPhotoFromLinkRequest,
    ): Promise<Result<WishResponse, ApiError>>;
    abstract remove(wishId: string): Promise<Result<null, ApiError>>;
    abstract getFile(wishId: string): Promise<Result<WishPhotoFile, ApiError>>;
    abstract previewLink(
        request: PreviewWishLinkRequest,
    ): Promise<Result<WishLinkPreviewResponse, ApiError>>;
}
