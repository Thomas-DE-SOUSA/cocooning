import {
    HttpMethodEnum,
    type HttpRequestConfig,
} from '@cocooning/client-infrastructure/shared/http';
import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import { WishesGateway } from '@cocooning/couple-client-business-logic/wishlist';
import {
    type CreateWishRequest,
    CreateWishRequestSchema,
    type EditWishRequest,
    EditWishRequestSchema,
} from '@cocooning/couple-contract/wishlist';
import type { SessionTokenProvider } from '../../session/session-headers';
import type { WishlistEndpoints } from '../endpoints/wishlist.endpoints';
import { WishlistRequest } from './wishlist-request';
import { asNothing, asWish, asWishList } from './wishlist.responses';

const OUTSIDE_CONTRACT: ApiError = {
    code: ApiErrorCodeEnum.VALIDATION_ERROR,
    message: 'Wish request does not match its contract',
    backendCode: null,
};
const { GET, POST, PATCH, DELETE } = HttpMethodEnum;

export class ApiWishesGateway extends WishesGateway {
    private readonly request: WishlistRequest;

    constructor(
        private readonly endpoints: WishlistEndpoints,
        httpConfig: HttpRequestConfig<ApiError>,
        getSessionToken: SessionTokenProvider,
    ) {
        super();
        this.request = new WishlistRequest(
            httpConfig,
            getSessionToken,
            OUTSIDE_CONTRACT,
        );
    }

    override listMine() {
        return this.request.send(
            GET,
            this.endpoints.myWishes,
            null,
            asWishList,
        );
    }

    override listPartner() {
        const url = this.endpoints.partnerWishes;
        return this.request.send(GET, url, null, asWishList);
    }

    override get(wishId: string) {
        return this.request.send(
            GET,
            this.endpoints.wish(wishId),
            null,
            asWish,
        );
    }

    override create(request: CreateWishRequest) {
        const valid = CreateWishRequestSchema.safeParse(request);
        return this.request.sendValid(
            POST,
            this.endpoints.wishes,
            valid,
            asWish,
        );
    }

    // R5: every detail sent again.
    override edit(wishId: string, request: EditWishRequest) {
        const valid = EditWishRequestSchema.safeParse(request);
        const url = this.endpoints.wish(wishId);
        return this.request.sendValid(PATCH, url, valid, asWish);
    }

    override delete(wishId: string) {
        const url = this.endpoints.wish(wishId);
        return this.request.send(DELETE, url, null, asNothing);
    }

    override setAside(wishId: string) {
        const url = this.endpoints.setAside(wishId);
        return this.request.send(POST, url, null, asWish);
    }

    override restore(wishId: string) {
        const url = this.endpoints.restore(wishId);
        return this.request.send(POST, url, null, asWish);
    }
}
