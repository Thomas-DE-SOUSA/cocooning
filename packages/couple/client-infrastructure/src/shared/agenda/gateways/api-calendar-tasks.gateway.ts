import {
    type HttpMethod,
    HttpMethodEnum,
    type HttpRequestConfig,
    parseResponse,
} from '@cocooning/client-infrastructure/shared/http';
import { CalendarTasksGateway } from '@cocooning/couple-client-business-logic/agenda';
import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import {
    CalendarTaskCompletionParamsRequestSchema,
    type CalendarTaskListResponse,
    CalendarTaskListResponseSchema,
    type CalendarTaskResponse,
    CalendarTaskResponseSchema,
    CheckCalendarTaskRequestSchema,
    type CreateCalendarTaskRequest,
    CreateCalendarTaskRequestSchema,
    type EditCalendarTaskRequest,
    EditCalendarTaskRequestSchema,
} from '@cocooning/couple-contract/agenda';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';
import type { SessionTokenProvider } from '../../session/session-headers';
import { sessionRequest } from '../../session/session-request';
import type { CalendarTasksEndpoints } from '../endpoints/calendar-tasks.endpoints';

const OUTSIDE_CONTRACT: ApiError = {
    code: ApiErrorCodeEnum.VALIDATION_ERROR,
    message: 'Calendar task request does not match its contract',
    backendCode: null,
};

const NO_BODY = null;

export class ApiCalendarTasksGateway extends CalendarTasksGateway {
    constructor(
        private readonly endpoints: CalendarTasksEndpoints,
        private readonly httpConfig: HttpRequestConfig<ApiError>,
        private readonly getSessionToken: SessionTokenProvider,
    ) {
        super();
    }

    override async list(): Promise<Result<CalendarTaskListResponse, ApiError>> {
        const result = await this.request(
            HttpMethodEnum.GET,
            this.endpoints.calendarTasks,
            NO_BODY,
        );
        return parseResponse(
            result,
            CalendarTaskListResponseSchema,
            this.httpConfig,
        );
    }

    override create(
        request: CreateCalendarTaskRequest,
    ): Promise<Result<CalendarTaskResponse, ApiError>> {
        const validated = CreateCalendarTaskRequestSchema.safeParse(request);
        if (!validated.success) return Promise.resolve(fail(OUTSIDE_CONTRACT));
        return this.calendarTask(
            HttpMethodEnum.POST,
            this.endpoints.calendarTasks,
            validated.data,
        );
    }

    // R19: the whole form, sent again.
    override edit(
        calendarTaskId: string,
        request: EditCalendarTaskRequest,
    ): Promise<Result<CalendarTaskResponse, ApiError>> {
        const validated = EditCalendarTaskRequestSchema.safeParse(request);
        if (!validated.success) return Promise.resolve(fail(OUTSIDE_CONTRACT));
        return this.calendarTask(
            HttpMethodEnum.PUT,
            this.endpoints.calendarTask(calendarTaskId),
            validated.data,
        );
    }

    override delete(calendarTaskId: string): Promise<Result<null, ApiError>> {
        return this.withoutBody(this.endpoints.calendarTask(calendarTaskId));
    }

    // R17, R18: the occurrence named by its day, done that day or today; the API answers the task.
    override check(
        calendarTaskId: string,
        scheduledOn: string,
        doneOn: string,
    ): Promise<Result<CalendarTaskResponse, ApiError>> {
        const params = CalendarTaskCompletionParamsRequestSchema.safeParse({
            calendarTaskId,
            scheduledOn,
        });
        const body = CheckCalendarTaskRequestSchema.safeParse({ doneOn });
        if (!params.success || !body.success) {
            return Promise.resolve(fail(OUTSIDE_CONTRACT));
        }
        return this.calendarTask(
            HttpMethodEnum.PUT,
            this.endpoints.completion(calendarTaskId, scheduledOn),
            body.data,
        );
    }

    override uncheck(
        calendarTaskId: string,
        scheduledOn: string,
    ): Promise<Result<null, ApiError>> {
        const params = CalendarTaskCompletionParamsRequestSchema.safeParse({
            calendarTaskId,
            scheduledOn,
        });
        if (!params.success) return Promise.resolve(fail(OUTSIDE_CONTRACT));
        return this.withoutBody(
            this.endpoints.completion(calendarTaskId, scheduledOn),
        );
    }

    private async calendarTask(
        method: HttpMethod,
        url: string,
        body: unknown,
    ): Promise<Result<CalendarTaskResponse, ApiError>> {
        const result = await this.request(method, url, body);
        return parseResponse(
            result,
            CalendarTaskResponseSchema,
            this.httpConfig,
        );
    }

    // The API answers 204 without a body to a deletion and to an uncheck.
    private async withoutBody(url: string): Promise<Result<null, ApiError>> {
        const result = await this.request(HttpMethodEnum.DELETE, url, NO_BODY);
        return result.success ? ok(null) : result;
    }

    private request(
        method: HttpMethod,
        url: string,
        body: unknown,
    ): Promise<Result<unknown, ApiError>> {
        return sessionRequest(
            this.getSessionToken,
            { url, method, body },
            this.httpConfig,
        );
    }
}
