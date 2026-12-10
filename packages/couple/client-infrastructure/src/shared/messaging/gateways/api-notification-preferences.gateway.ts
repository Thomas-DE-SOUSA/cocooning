import {
    HttpMethodEnum,
    type HttpRequestConfig,
    parseResponse,
} from '@cocooning/client-infrastructure/shared/http';
import { NotificationPreferencesGateway } from '@cocooning/couple-client-business-logic/messaging';
import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import {
    NotificationPreferenceParamsRequestSchema,
    type NotificationPreferencesResponse,
    NotificationPreferencesResponseSchema,
    SetNotificationPreferenceRequestSchema,
} from '@cocooning/couple-contract/messaging';
import type { NotificationCategory } from '@cocooning/couple-shared-kernel/enums';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';
import type { SessionTokenProvider } from '../../session/session-headers';
import { sessionRequest } from '../../session/session-request';
import type { MessagingEndpoints } from '../endpoints/messaging.endpoints';

const OUTSIDE_CONTRACT: ApiError = {
    code: ApiErrorCodeEnum.VALIDATION_ERROR,
    message: 'Notification preference request does not match its contract',
    backendCode: null,
};

export class ApiNotificationPreferencesGateway extends NotificationPreferencesGateway {
    constructor(
        private readonly endpoints: MessagingEndpoints,
        private readonly httpConfig: HttpRequestConfig<ApiError>,
        private readonly getSessionToken: SessionTokenProvider,
    ) {
        super();
    }

    override async listNotificationPreferences(): Promise<
        Result<NotificationPreferencesResponse, ApiError>
    > {
        const result = await sessionRequest(
            this.getSessionToken,
            {
                url: this.endpoints.notificationPreferences,
                method: HttpMethodEnum.GET,
                body: null,
            },
            this.httpConfig,
        );
        return parseResponse(
            result,
            NotificationPreferencesResponseSchema,
            this.httpConfig,
        );
    }

    // R18: PUT, idempotent; the API answers 204 without a body.
    override async setNotificationPreference(
        category: NotificationCategory,
        enabled: boolean,
    ): Promise<Result<null, ApiError>> {
        const params = NotificationPreferenceParamsRequestSchema.safeParse({
            category,
        });
        const body = SetNotificationPreferenceRequestSchema.safeParse({
            enabled,
        });
        if (!params.success || !body.success) return fail(OUTSIDE_CONTRACT);
        const result = await sessionRequest(
            this.getSessionToken,
            {
                url: this.endpoints.notificationPreference(
                    params.data.category,
                ),
                method: HttpMethodEnum.PUT,
                body: body.data,
            },
            this.httpConfig,
        );
        return result.success ? ok(null) : result;
    }
}
