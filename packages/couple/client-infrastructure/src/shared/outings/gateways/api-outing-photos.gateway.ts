import {
    HttpMethodEnum,
    type HttpRequestConfig,
} from '@cocooning/client-infrastructure/shared/http';
import {
    OutingPhotosGateway,
    type OutingPhotoUpload,
} from '@cocooning/couple-client-business-logic/outings';
import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import {
    type PreviewOutingLinkRequest,
    PreviewOutingLinkRequestSchema,
    type SetOutingPhotoFromLinkRequest,
    SetOutingPhotoFromLinkRequestSchema,
} from '@cocooning/couple-contract/outings';
import { sessionBytesRequest } from '../../session/session-bytes-request';
import type { SessionTokenProvider } from '../../session/session-headers';
import type { OutingPhotosEndpoints } from '../endpoints/outing-photos.endpoints';
import {
    toOutingPhotoFile,
    toOutingPhotoFormData,
} from './outing-photo.mappers';
import { asOutingLinkPreview } from './outing-photos.responses';
import { OutingsRequest } from './outings-request';
import { asNothing, asOuting } from './outings.responses';

const OUTSIDE_CONTRACT: ApiError = {
    code: ApiErrorCodeEnum.VALIDATION_ERROR,
    message: 'Outing photo request does not match its contract',
    backendCode: null,
};
const { GET, POST, PUT, DELETE } = HttpMethodEnum;

export class ApiOutingPhotosGateway extends OutingPhotosGateway {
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

    override upload(outingId: string, photo: OutingPhotoUpload) {
        const url = this.endpoints.photo(outingId);
        return this.request.send(
            PUT,
            url,
            toOutingPhotoFormData(photo),
            asOuting,
        );
    }

    // R6: the API downloads the image « Remplir » found.
    override setFromLink(
        outingId: string,
        request: SetOutingPhotoFromLinkRequest,
    ) {
        const valid = SetOutingPhotoFromLinkRequestSchema.safeParse(request);
        const url = this.endpoints.photoFromLink(outingId);
        return this.request.sendValid(PUT, url, valid, asOuting);
    }

    override remove(outingId: string) {
        const url = this.endpoints.photo(outingId);
        return this.request.send(DELETE, url, null, asNothing);
    }

    override async getFile(outingId: string) {
        const result = await sessionBytesRequest(
            this.getSessionToken,
            { url: this.endpoints.photo(outingId), method: GET, body: null },
            this.httpConfig,
        );
        return toOutingPhotoFile(result, this.httpConfig);
    }

    override previewLink(request: PreviewOutingLinkRequest) {
        const valid = PreviewOutingLinkRequestSchema.safeParse(request);
        const url = this.endpoints.linkPreviews;
        return this.request.sendValid(POST, url, valid, asOutingLinkPreview);
    }
}
