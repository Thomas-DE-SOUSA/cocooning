import {
    HttpMethodEnum,
    type HttpRequestConfig,
} from '@cocooning/client-infrastructure/shared/http';
import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import { WishClaimsGateway } from '@cocooning/couple-client-business-logic/wishlist';
import {
    type MarkWishClaimPurchasedRequest,
    MarkWishClaimPurchasedRequestSchema,
} from '@cocooning/couple-contract/wishlist';
import type { SessionTokenProvider } from '../../session/session-headers';
import type { WishlistEndpoints } from '../endpoints/wishlist.endpoints';
import { WishlistRequest } from './wishlist-request';
import { asNothing, asWishClaim, asWishClaimList } from './wishlist.responses';

const OUTSIDE_CONTRACT: ApiError = {
    code: ApiErrorCodeEnum.VALIDATION_ERROR,
    message: 'Wish claim request does not match its contract',
    backendCode: null,
};
const { GET, POST, PATCH, DELETE } = HttpMethodEnum;

// R7, R8: the claim of a wish is its « claim » route, told apart by the verb.
export class ApiWishClaimsGateway extends WishClaimsGateway {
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
        const url = this.endpoints.myWishClaims;
        return this.request.send(GET, url, null, asWishClaimList);
    }

    override claim(wishId: string) {
        const url = this.endpoints.claim(wishId);
        return this.request.send(POST, url, null, asWishClaim);
    }

    override unclaim(wishId: string) {
        const url = this.endpoints.claim(wishId);
        return this.request.send(DELETE, url, null, asNothing);
    }

    override markPurchased(
        wishId: string,
        request: MarkWishClaimPurchasedRequest,
    ) {
        const valid = MarkWishClaimPurchasedRequestSchema.safeParse(request);
        const url = this.endpoints.claim(wishId);
        return this.request.sendValid(PATCH, url, valid, asWishClaim);
    }
}
