import {
    HttpMethodEnum,
    type HttpRequestConfig,
} from '@cocooning/client-infrastructure/shared/http';
import { OutingsGateway } from '@cocooning/couple-client-business-logic/outings';
import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import {
    type CreateOutingRequest,
    CreateOutingRequestSchema,
    type EditOutingMemoryRequest,
    EditOutingMemoryRequestSchema,
    type EditOutingRequest,
    EditOutingRequestSchema,
    type MarkOutingDoneRequest,
    MarkOutingDoneRequestSchema,
} from '@cocooning/couple-contract/outings';
import type { SessionTokenProvider } from '../../session/session-headers';
import type { OutingsEndpoints } from '../endpoints/outings.endpoints';
import { OutingsRequest } from './outings-request';
import { asNothing, asOuting, asOutingList } from './outings.responses';

const OUTSIDE_CONTRACT: ApiError = {
    code: ApiErrorCodeEnum.VALIDATION_ERROR,
    message: 'Outing request does not match its contract',
    backendCode: null,
};
const { GET, POST, PATCH, DELETE } = HttpMethodEnum;
const NO_BODY = null;

export class ApiOutingsGateway extends OutingsGateway {
    private readonly request: OutingsRequest;

    constructor(
        private readonly endpoints: OutingsEndpoints,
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

    override listPlanned() {
        const url = this.endpoints.outings;
        return this.request.send(GET, url, NO_BODY, asOutingList);
    }

    override listMemories() {
        const url = this.endpoints.memories;
        return this.request.send(GET, url, NO_BODY, asOutingList);
    }

    override get(outingId: string) {
        const url = this.endpoints.outing(outingId);
        return this.request.send(GET, url, NO_BODY, asOuting);
    }

    override create(request: CreateOutingRequest) {
        const valid = CreateOutingRequestSchema.safeParse(request);
        const url = this.endpoints.outings;
        return this.request.sendValid(POST, url, valid, asOuting);
    }

    // R3: every detail sent again; the visibility has its own routes.
    override edit(outingId: string, request: EditOutingRequest) {
        const valid = EditOutingRequestSchema.safeParse(request);
        const url = this.endpoints.outing(outingId);
        return this.request.sendValid(PATCH, url, valid, asOuting);
    }

    override delete(outingId: string) {
        const url = this.endpoints.outing(outingId);
        return this.request.send(DELETE, url, NO_BODY, asNothing);
    }

    override share(outingId: string) {
        const url = this.endpoints.share(outingId);
        return this.request.send(POST, url, NO_BODY, asOuting);
    }

    override makePrivate(outingId: string) {
        const url = this.endpoints.makePrivate(outingId);
        return this.request.send(POST, url, NO_BODY, asOuting);
    }

    override markDone(outingId: string, request: MarkOutingDoneRequest) {
        const valid = MarkOutingDoneRequestSchema.safeParse(request);
        const url = this.endpoints.markDone(outingId);
        return this.request.sendValid(POST, url, valid, asOuting);
    }

    override revisit(outingId: string) {
        const url = this.endpoints.revisit(outingId);
        return this.request.send(POST, url, NO_BODY, asOuting);
    }

    override editMemory(
        outingId: string,
        outingMemoryId: string,
        request: EditOutingMemoryRequest,
    ) {
        const valid = EditOutingMemoryRequestSchema.safeParse(request);
        const url = this.endpoints.memory(outingId, outingMemoryId);
        return this.request.sendValid(PATCH, url, valid, asOuting);
    }
}
