import {
    HttpMethodEnum,
    type HttpRequestConfig,
    httpRequest,
    parseResponse,
} from '@cocooning/client-infrastructure/shared/http';
import { UrgentAlertGateway } from '@cocooning/couple-client-business-logic/messaging';
import type { ApiRefusal } from '@cocooning/couple-client-business-logic/shared';
import {
    type UrgentAlertResponse,
    UrgentAlertResponseSchema,
} from '@cocooning/couple-contract/messaging';
import { fail, type Result } from '@cocooning/shared-kernel/utils';
import {
    type SessionTokenProvider,
    sessionHeaders,
} from '../../session/session-headers';
import type { MessagingEndpoints } from '../endpoints/messaging.endpoints';

// R19, R20: POST without a body; a refusal keeps its context, the seconds left of URGENT_ALERT_TOO_SOON.
export class ApiUrgentAlertGateway extends UrgentAlertGateway {
    constructor(
        private readonly endpoints: MessagingEndpoints,
        private readonly httpConfig: HttpRequestConfig<ApiRefusal>,
        private readonly getSessionToken: SessionTokenProvider,
    ) {
        super();
    }

    override async sendUrgentAlert(): Promise<
        Result<UrgentAlertResponse, ApiRefusal>
    > {
        const headers = await sessionHeaders(this.getSessionToken);
        if (!headers.success) return fail({ ...headers.error, context: null });
        const result = await httpRequest(
            {
                url: this.endpoints.urgentAlerts,
                method: HttpMethodEnum.POST,
                body: null,
                headers: headers.value,
            },
            this.httpConfig,
        );
        return parseResponse(
            result,
            UrgentAlertResponseSchema,
            this.httpConfig,
        );
    }
}
