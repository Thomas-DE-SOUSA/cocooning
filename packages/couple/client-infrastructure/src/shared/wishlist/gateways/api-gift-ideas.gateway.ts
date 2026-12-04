import {
    HttpMethodEnum,
    type HttpRequestConfig,
} from '@cocooning/client-infrastructure/shared/http';
import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import { GiftIdeasGateway } from '@cocooning/couple-client-business-logic/wishlist';
import {
    type CreateGiftIdeaRequest,
    CreateGiftIdeaRequestSchema,
    type EditGiftIdeaRequest,
    EditGiftIdeaRequestSchema,
    type MarkGiftIdeaPurchasedRequest,
    MarkGiftIdeaPurchasedRequestSchema,
} from '@cocooning/couple-contract/wishlist';
import type { SessionTokenProvider } from '../../session/session-headers';
import type { GiftIdeasEndpoints } from '../endpoints/gift-ideas.endpoints';
import { WishlistRequest } from './wishlist-request';
import { asGiftIdea, asGiftIdeaList, asNothing } from './wishlist.responses';

const OUTSIDE_CONTRACT: ApiError = {
    code: ApiErrorCodeEnum.VALIDATION_ERROR,
    message: 'Gift idea request does not match its contract',
    backendCode: null,
};
const { GET, POST, PATCH, DELETE } = HttpMethodEnum;

export class ApiGiftIdeasGateway extends GiftIdeasGateway {
    private readonly request: WishlistRequest;

    constructor(
        private readonly endpoints: GiftIdeasEndpoints,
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
        const url = this.endpoints.giftIdeas;
        return this.request.send(GET, url, null, asGiftIdeaList);
    }

    override get(giftIdeaId: string) {
        const url = this.endpoints.giftIdea(giftIdeaId);
        return this.request.send(GET, url, null, asGiftIdea);
    }

    override create(request: CreateGiftIdeaRequest) {
        const valid = CreateGiftIdeaRequestSchema.safeParse(request);
        const url = this.endpoints.giftIdeas;
        return this.request.sendValid(POST, url, valid, asGiftIdea);
    }

    // R16: every detail sent again.
    override edit(giftIdeaId: string, request: EditGiftIdeaRequest) {
        const valid = EditGiftIdeaRequestSchema.safeParse(request);
        const url = this.endpoints.giftIdea(giftIdeaId);
        return this.request.sendValid(PATCH, url, valid, asGiftIdea);
    }

    override delete(giftIdeaId: string) {
        const url = this.endpoints.giftIdea(giftIdeaId);
        return this.request.send(DELETE, url, null, asNothing);
    }

    override plan(giftIdeaId: string) {
        const url = this.endpoints.plan(giftIdeaId);
        return this.request.send(POST, url, null, asGiftIdea);
    }

    override unplan(giftIdeaId: string) {
        const url = this.endpoints.plan(giftIdeaId);
        return this.request.send(DELETE, url, null, asNothing);
    }

    override markPurchased(
        giftIdeaId: string,
        request: MarkGiftIdeaPurchasedRequest,
    ) {
        const valid = MarkGiftIdeaPurchasedRequestSchema.safeParse(request);
        const url = this.endpoints.purchase(giftIdeaId);
        return this.request.sendValid(PATCH, url, valid, asGiftIdea);
    }
}
