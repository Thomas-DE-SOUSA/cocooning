import {
    HttpMethodEnum,
    type HttpRequestConfig,
} from '@cocooning/client-infrastructure/shared/http';
import { OutingLabelsGateway } from '@cocooning/couple-client-business-logic/outings';
import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import {
    type CreateOutingLabelRequest,
    CreateOutingLabelRequestSchema,
    type EditOutingLabelRequest,
    EditOutingLabelRequestSchema,
} from '@cocooning/couple-contract/outings';
import type { SessionTokenProvider } from '../../session/session-headers';
import type { OutingLabelsEndpoints } from '../endpoints/outing-labels.endpoints';
import { OutingsRequest } from './outings-request';
import {
    asNothing,
    asOutingLabel,
    asOutingLabelList,
} from './outings.responses';

const OUTSIDE_CONTRACT: ApiError = {
    code: ApiErrorCodeEnum.VALIDATION_ERROR,
    message: 'Outing label request does not match its contract',
    backendCode: null,
};
const { GET, POST, PATCH, DELETE } = HttpMethodEnum;
const NO_BODY = null;

export class ApiOutingLabelsGateway extends OutingLabelsGateway {
    private readonly request: OutingsRequest;

    constructor(
        private readonly endpoints: OutingLabelsEndpoints,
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

    override list() {
        const url = this.endpoints.outingLabels;
        return this.request.send(GET, url, NO_BODY, asOutingLabelList);
    }

    // R7: the five starter labels for a couple without any; the labels of the couple either way.
    override createStarter() {
        const url = this.endpoints.starter;
        return this.request.send(POST, url, NO_BODY, asOutingLabelList);
    }

    override create(request: CreateOutingLabelRequest) {
        const valid = CreateOutingLabelRequestSchema.safeParse(request);
        const url = this.endpoints.outingLabels;
        return this.request.sendValid(POST, url, valid, asOutingLabel);
    }

    // R7: the name and the colour, both sent again.
    override edit(outingLabelId: string, request: EditOutingLabelRequest) {
        const valid = EditOutingLabelRequestSchema.safeParse(request);
        const url = this.endpoints.outingLabel(outingLabelId);
        return this.request.sendValid(PATCH, url, valid, asOutingLabel);
    }

    override delete(outingLabelId: string) {
        const url = this.endpoints.outingLabel(outingLabelId);
        return this.request.send(DELETE, url, NO_BODY, asNothing);
    }
}
