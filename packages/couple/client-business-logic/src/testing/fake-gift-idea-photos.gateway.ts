import type {
    GiftIdeaResponse,
    SetWishPhotoFromLinkRequest,
} from '@cocooning/couple-contract/wishlist';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../shared/api-error';
import type { WishPhotoFile } from '../wishlist/domain/models/wish-photo-file';
import type { WishPhotoUpload } from '../wishlist/domain/models/wish-photo-upload';
import { GiftIdeaPhotosGateway } from '../wishlist/domain/ports/gift-idea-photos.gateway';
import { A_GIFT_IDEA } from './gift-ideas-fixtures';
import { A_WISH_PHOTO_FILE } from './wishlist-fixtures';

export type GiftIdeaPhotosGatewayCall =
    | {
          readonly operation: 'upload';
          readonly giftIdeaId: string;
          readonly photo: WishPhotoUpload;
      }
    | {
          readonly operation: 'setFromLink';
          readonly giftIdeaId: string;
          readonly request: SetWishPhotoFromLinkRequest;
      }
    | { readonly operation: 'remove' | 'getFile'; readonly giftIdeaId: string };

// One idea and one file answer every call, or one refusal does.
export class FakeGiftIdeaPhotosGateway extends GiftIdeaPhotosGateway {
    readonly calls: GiftIdeaPhotosGatewayCall[] = [];
    private refusal: ApiError | null = null;

    givenRefusal(error: ApiError): void {
        this.refusal = error;
    }

    override upload(giftIdeaId: string, photo: WishPhotoUpload) {
        return this.respond<GiftIdeaResponse>(
            { operation: 'upload', giftIdeaId, photo },
            { ...A_GIFT_IDEA, giftIdeaId },
        );
    }

    override setFromLink(
        giftIdeaId: string,
        request: SetWishPhotoFromLinkRequest,
    ) {
        return this.respond<GiftIdeaResponse>(
            { operation: 'setFromLink', giftIdeaId, request },
            { ...A_GIFT_IDEA, giftIdeaId },
        );
    }

    override remove(giftIdeaId: string) {
        return this.respond<null>({ operation: 'remove', giftIdeaId }, null);
    }

    override getFile(giftIdeaId: string) {
        return this.respond<WishPhotoFile>(
            { operation: 'getFile', giftIdeaId },
            A_WISH_PHOTO_FILE,
        );
    }

    private respond<T>(
        call: GiftIdeaPhotosGatewayCall,
        value: T,
    ): Promise<Result<T, ApiError>> {
        this.calls.push(call);
        return Promise.resolve(
            this.refusal === null ? ok(value) : fail(this.refusal),
        );
    }
}
