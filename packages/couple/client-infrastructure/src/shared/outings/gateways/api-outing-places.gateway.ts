import {
    HttpMethodEnum,
    type HttpRequestConfig,
} from '@cocooning/client-infrastructure/shared/http';
import { OutingPlacesGateway } from '@cocooning/couple-client-business-logic/outings';
import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import {
    type PlaceSearchQueryRequest,
    PlaceSearchQueryRequestSchema,
} from '@cocooning/couple-contract/outings';
import { fail } from '@cocooning/shared-kernel/utils';
import type { SessionTokenProvider } from '../../session/session-headers';
import type { OutingPhotosEndpoints } from '../endpoints/outing-photos.endpoints';
import { OutingsRequest } from './outings-request';
import { asPlaceSuggestionList } from './outing-photos.responses';

const OUTSIDE_CONTRACT: ApiError = {
    code: ApiErrorCodeEnum.VALIDATION_ERROR,
    message: 'Place search request does not match its contract',
    backendCode: null,
};

export class ApiOutingPlacesGateway extends OutingPlacesGateway {
    private readonly request: OutingsRequest;

    constructor(
        private readonly endpoints: OutingPhotosEndpoints,
        httpConfig: HttpRequestConfig<ApiError>,
        getSessionToken: SessionTokenProvider,
    ) {
        super();
        this.request = new OutingsRequest(
            httpConfig,
            getSessionToken,
            OUTSIDE_CONTRACT,
        );
    }

    // R9: the search goes in the query string, checked like the API reads it; Photon down is a 503 kept with its code.
    override search(request: PlaceSearchQueryRequest) {
        const valid = PlaceSearchQueryRequestSchema.safeParse(request);
        if (!valid.success) return Promise.resolve(fail(OUTSIDE_CONTRACT));
        const query = new URLSearchParams(valid.data).toString();
        const url = `${this.endpoints.places}?${query}`;
        return this.request.send(
            HttpMethodEnum.GET,
            url,
            null,
            asPlaceSuggestionList,
        );
    }
}
