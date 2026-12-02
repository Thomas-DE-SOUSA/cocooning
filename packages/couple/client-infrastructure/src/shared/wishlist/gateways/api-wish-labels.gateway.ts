import {
    HttpMethodEnum,
    type HttpRequestConfig,
} from '@cocooning/client-infrastructure/shared/http';
import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import { WishLabelsGateway } from '@cocooning/couple-client-business-logic/wishlist';
import {
    type CreateWishLabelRequest,
    CreateWishLabelRequestSchema,
    type EditWishLabelRequest,
    EditWishLabelRequestSchema,
} from '@cocooning/couple-contract/wishlist';
import type { SessionTokenProvider } from '../../session/session-headers';
import type { WishLabelsEndpoints } from '../endpoints/wish-labels.endpoints';
import { WishlistRequest } from './wishlist-request';
import { asNothing, asWishLabel, asWishLabelList } from './wishlist.responses';

const OUTSIDE_CONTRACT: ApiError = {
    code: ApiErrorCodeEnum.VALIDATION_ERROR,
    message: 'Wish label request does not match its contract',
    backendCode: null,
};
const { GET, POST, PATCH, DELETE } = HttpMethodEnum;

export class ApiWishLabelsGateway extends WishLabelsGateway {
    private readonly request: WishlistRequest;

    constructor(
        private readonly endpoints: WishLabelsEndpoints,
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

    override list() {
        const url = this.endpoints.wishLabels;
        return this.request.send(GET, url, null, asWishLabelList);
    }

    override create(request: CreateWishLabelRequest) {
        const valid = CreateWishLabelRequestSchema.safeParse(request);
        const url = this.endpoints.wishLabels;
        return this.request.sendValid(POST, url, valid, asWishLabel);
    }

    // R6: the name and the colour, both sent again.
    override edit(wishLabelId: string, request: EditWishLabelRequest) {
        const valid = EditWishLabelRequestSchema.safeParse(request);
        const url = this.endpoints.wishLabel(wishLabelId);
        return this.request.sendValid(PATCH, url, valid, asWishLabel);
    }

    override delete(wishLabelId: string) {
        const url = this.endpoints.wishLabel(wishLabelId);
        return this.request.send(DELETE, url, null, asNothing);
    }
}
