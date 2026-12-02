import {
    HttpMethodEnum,
    type HttpRequestConfig,
} from '@cocooning/client-infrastructure/shared/http';
import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import {
    WishPhotosGateway,
    type WishPhotoUpload,
} from '@cocooning/couple-client-business-logic/wishlist';
import {
    type PreviewWishLinkRequest,
    PreviewWishLinkRequestSchema,
    type SetWishPhotoFromLinkRequest,
    SetWishPhotoFromLinkRequestSchema,
} from '@cocooning/couple-contract/wishlist';
import { sessionBytesRequest } from '../../session/session-bytes-request';
import type { SessionTokenProvider } from '../../session/session-headers';
import type { WishlistEndpoints } from '../endpoints/wishlist.endpoints';
import { toWishPhotoFile } from './to-wish-photo-file.mapper';
import { toWishPhotoFormData } from './to-wish-photo-form-data.mapper';
import { WishlistRequest } from './wishlist-request';
import { asNothing, asWish, asWishLinkPreview } from './wishlist.responses';

const OUTSIDE_CONTRACT: ApiError = {
    code: ApiErrorCodeEnum.VALIDATION_ERROR,
    message: 'Wish photo request does not match its contract',
    backendCode: null,
};
const { GET, POST, PUT, DELETE } = HttpMethodEnum;

export class ApiWishPhotosGateway extends WishPhotosGateway {
    private readonly request: WishlistRequest;

    constructor(
        private readonly endpoints: WishlistEndpoints,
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

    override upload(wishId: string, photo: WishPhotoUpload) {
        const url = this.endpoints.photo(wishId);
        return this.request.send(PUT, url, toWishPhotoFormData(photo), asWish);
    }

    // R3: the API downloads the image « Remplir » found.
    override setFromLink(wishId: string, request: SetWishPhotoFromLinkRequest) {
        const valid = SetWishPhotoFromLinkRequestSchema.safeParse(request);
        const url = this.endpoints.photoFromLink(wishId);
        return this.request.sendValid(PUT, url, valid, asWish);
    }

    override remove(wishId: string) {
        const url = this.endpoints.photo(wishId);
        return this.request.send(DELETE, url, null, asNothing);
    }

    override async getFile(wishId: string) {
        const result = await sessionBytesRequest(
            this.getSessionToken,
            { url: this.endpoints.photo(wishId), method: GET, body: null },
            this.httpConfig,
        );
        return toWishPhotoFile(result, this.httpConfig);
    }

    override previewLink(request: PreviewWishLinkRequest) {
        const valid = PreviewWishLinkRequestSchema.safeParse(request);
        const url = this.endpoints.linkPreviews;
        return this.request.sendValid(POST, url, valid, asWishLinkPreview);
    }
}
