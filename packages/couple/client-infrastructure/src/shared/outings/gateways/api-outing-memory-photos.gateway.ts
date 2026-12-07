import {
    HttpMethodEnum,
    type HttpRequestConfig,
} from '@cocooning/client-infrastructure/shared/http';
import {
    OutingMemoryPhotosGateway,
    type OutingPhotoUpload,
} from '@cocooning/couple-client-business-logic/outings';
import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import { sessionBytesRequest } from '../../session/session-bytes-request';
import type { SessionTokenProvider } from '../../session/session-headers';
import type { OutingPhotosEndpoints } from '../endpoints/outing-photos.endpoints';
import {
    toOutingPhotoFile,
    toOutingPhotoFormData,
} from './outing-photo.mappers';
import { OutingsRequest } from './outings-request';
import { asNothing, asOuting } from './outings.responses';

const OUTSIDE_CONTRACT: ApiError = {
    code: ApiErrorCodeEnum.VALIDATION_ERROR,
    message: 'Outing memory photo request does not match its contract',
    backendCode: null,
};
const { GET, PUT, DELETE } = HttpMethodEnum;

// R12: the photo of a memory, on the route of the memory, told apart by the HTTP verb.
export class ApiOutingMemoryPhotosGateway extends OutingMemoryPhotosGateway {
    private readonly request: OutingsRequest;

    constructor(
        private readonly endpoints: OutingPhotosEndpoints,
        private readonly httpConfig: HttpRequestConfig<ApiError>,
        private readonly getSessionToken: SessionTokenProvider,
    ) {
        super();
        this.request = new OutingsRequest(
            httpConfig,
            getSessionToken,
            OUTSIDE_CONTRACT,
        );
    }

    override upload(
        outingId: string,
        outingMemoryId: string,
        photo: OutingPhotoUpload,
    ) {
        const url = this.endpoints.memoryPhoto(outingId, outingMemoryId);
        return this.request.send(
            PUT,
            url,
            toOutingPhotoFormData(photo),
            asOuting,
        );
    }

    override remove(outingId: string, outingMemoryId: string) {
        const url = this.endpoints.memoryPhoto(outingId, outingMemoryId);
        return this.request.send(DELETE, url, null, asNothing);
    }

    override async getFile(outingId: string, outingMemoryId: string) {
        const url = this.endpoints.memoryPhoto(outingId, outingMemoryId);
        const result = await sessionBytesRequest(
            this.getSessionToken,
            { url, method: GET, body: null },
            this.httpConfig,
        );
        return toOutingPhotoFile(result, this.httpConfig);
    }
}
