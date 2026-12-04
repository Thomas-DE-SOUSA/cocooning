import {
    HttpMethodEnum,
    type HttpRequestConfig,
} from '@cocooning/client-infrastructure/shared/http';
import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import {
    GiftIdeaPhotosGateway,
    type WishPhotoUpload,
} from '@cocooning/couple-client-business-logic/wishlist';
import {
    type SetWishPhotoFromLinkRequest,
    SetWishPhotoFromLinkRequestSchema,
} from '@cocooning/couple-contract/wishlist';
import { sessionBytesRequest } from '../../session/session-bytes-request';
import type { SessionTokenProvider } from '../../session/session-headers';
import type { GiftIdeasEndpoints } from '../endpoints/gift-ideas.endpoints';
import { toWishPhotoFile } from './to-wish-photo-file.mapper';
import { toWishPhotoFormData } from './to-wish-photo-form-data.mapper';
import { WishlistRequest } from './wishlist-request';
import { asGiftIdea, asNothing } from './wishlist.responses';

const OUTSIDE_CONTRACT: ApiError = {
    code: ApiErrorCodeEnum.VALIDATION_ERROR,
    message: 'Gift idea photo request does not match its contract',
    backendCode: null,
};
const { GET, PUT, DELETE } = HttpMethodEnum;

// R14: the photo of an idea travels like the photo of a wish, same field and same formats.
export class ApiGiftIdeaPhotosGateway extends GiftIdeaPhotosGateway {
    private readonly request: WishlistRequest;

    constructor(
        private readonly endpoints: GiftIdeasEndpoints,
        private readonly httpConfig: HttpRequestConfig<ApiError>,
        private readonly getSessionToken: SessionTokenProvider,
    ) {
        super();
        this.request = new WishlistRequest(
            httpConfig,
            getSessionToken,
            OUTSIDE_CONTRACT,
        );
    }

    override upload(giftIdeaId: string, photo: WishPhotoUpload) {
        const url = this.endpoints.photo(giftIdeaId);
        const body = toWishPhotoFormData(photo);
        return this.request.send(PUT, url, body, asGiftIdea);
    }

    override setFromLink(
        giftIdeaId: string,
        request: SetWishPhotoFromLinkRequest,
    ) {
        const valid = SetWishPhotoFromLinkRequestSchema.safeParse(request);
        const url = this.endpoints.photoFromLink(giftIdeaId);
        return this.request.sendValid(PUT, url, valid, asGiftIdea);
    }

    override remove(giftIdeaId: string) {
        const url = this.endpoints.photo(giftIdeaId);
        return this.request.send(DELETE, url, null, asNothing);
    }

    override async getFile(giftIdeaId: string) {
        const result = await sessionBytesRequest(
            this.getSessionToken,
            { url: this.endpoints.photo(giftIdeaId), method: GET, body: null },
            this.httpConfig,
        );
        return toWishPhotoFile(result, this.httpConfig);
    }
}
