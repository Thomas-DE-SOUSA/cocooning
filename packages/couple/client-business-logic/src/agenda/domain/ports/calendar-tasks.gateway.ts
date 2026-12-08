import type {
    CalendarTaskListResponse,
    CalendarTaskResponse,
    CreateCalendarTaskRequest,
    EditCalendarTaskRequest,
} from '@cocooning/couple-contract/agenda';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';

// The tasks of the couple (R15 to R20); every call acts for the signed-in partner, the API finds the couple (decision 0041).
export abstract class CalendarTasksGateway {
    abstract list(): Promise<Result<CalendarTaskListResponse, ApiError>>;
    abstract create(
        request: CreateCalendarTaskRequest,
    ): Promise<Result<CalendarTaskResponse, ApiError>>;
    abstract edit(
        calendarTaskId: string,
        request: EditCalendarTaskRequest,
    ): Promise<Result<CalendarTaskResponse, ApiError>>;
    abstract delete(calendarTaskId: string): Promise<Result<null, ApiError>>;
    abstract check(
        calendarTaskId: string,
        scheduledOn: string,
        doneOn: string,
    ): Promise<Result<CalendarTaskResponse, ApiError>>;
    abstract uncheck(
        calendarTaskId: string,
        scheduledOn: string,
    ): Promise<Result<null, ApiError>>;
}
