import type { WishLinkPreviewResponse } from '@cocooning/couple-contract/wishlist';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { WishPhotosGateway } from '../../domain/ports/wish-photos.gateway';

// R3, « Remplir »: what the page of the link gives, to prefill the form; nothing is saved.
export class PreviewWishLinkUseCase {
    constructor(private readonly wishPhotosGateway: WishPhotosGateway) {}

    execute(url: string): Promise<Result<WishLinkPreviewResponse, ApiError>> {
        return this.wishPhotosGateway.previewLink({ url });
    }
}
