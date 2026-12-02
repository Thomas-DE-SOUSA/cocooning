import type {
    PreviewWishLinkRequest,
    SetWishPhotoFromLinkRequest,
    WishLinkPreviewResponse,
    WishResponse,
} from '@cocooning/couple-contract/wishlist';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../shared/api-error';
import type { WishPhotoFile } from '../wishlist/domain/models/wish-photo-file';
import type { WishPhotoUpload } from '../wishlist/domain/models/wish-photo-upload';
import { WishPhotosGateway } from '../wishlist/domain/ports/wish-photos.gateway';
import {
    A_WISH,
    A_WISH_LINK_PREVIEW,
    A_WISH_PHOTO_FILE,
} from './wishlist-fixtures';

export type WishPhotosGatewayCall =
    | {
          readonly operation: 'upload';
          readonly wishId: string;
          readonly photo: WishPhotoUpload;
      }
    | {
          readonly operation: 'setFromLink';
          readonly wishId: string;
          readonly request: SetWishPhotoFromLinkRequest;
      }
    | { readonly operation: 'remove' | 'getFile'; readonly wishId: string }
    | {
          readonly operation: 'previewLink';
          readonly request: PreviewWishLinkRequest;
      };

// One wish, one file and one preview answer every call, or one refusal does.
export class FakeWishPhotosGateway extends WishPhotosGateway {
    readonly calls: WishPhotosGatewayCall[] = [];
    private refusal: ApiError | null = null;

    givenRefusal(error: ApiError): void {
        this.refusal = error;
    }

    override upload(wishId: string, photo: WishPhotoUpload) {
        return this.respond<WishResponse>(
            { operation: 'upload', wishId, photo },
            { ...A_WISH, wishId },
        );
    }

    override setFromLink(wishId: string, request: SetWishPhotoFromLinkRequest) {
        return this.respond<WishResponse>(
            { operation: 'setFromLink', wishId, request },
            { ...A_WISH, wishId },
        );
    }

    override remove(wishId: string) {
        return this.respond<null>({ operation: 'remove', wishId }, null);
    }

    override getFile(wishId: string) {
        return this.respond<WishPhotoFile>(
            { operation: 'getFile', wishId },
            A_WISH_PHOTO_FILE,
        );
    }

    override previewLink(request: PreviewWishLinkRequest) {
        return this.respond<WishLinkPreviewResponse>(
            { operation: 'previewLink', request },
            A_WISH_LINK_PREVIEW,
        );
    }

    private respond<T>(
        call: WishPhotosGatewayCall,
        value: T,
    ): Promise<Result<T, ApiError>> {
        this.calls.push(call);
        return Promise.resolve(
            this.refusal === null ? ok(value) : fail(this.refusal),
        );
    }
}
