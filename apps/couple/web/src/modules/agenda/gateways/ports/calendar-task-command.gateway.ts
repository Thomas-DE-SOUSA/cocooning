import type {
    CalendarTaskForm,
    CheckCalendarTaskCommand,
} from '@cocooning/couple-client-business-logic/agenda';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { Result } from '@cocooning/shared-kernel/utils';

// The writes of the task rows and of the task sheet; the page reads the agenda again after each one (decision 0036).
export abstract class CalendarTaskCommandGateway {
    abstract createCalendarTask(
        form: CalendarTaskForm,
    ): Promise<Result<null, ApiError>>;
    abstract editCalendarTask(
        calendarTaskId: string,
        form: CalendarTaskForm,
        isOwner: boolean,
    ): Promise<Result<null, ApiError>>;
    abstract deleteCalendarTask(
        calendarTaskId: string,
    ): Promise<Result<null, ApiError>>;
    abstract checkCalendarTask(
        command: CheckCalendarTaskCommand,
    ): Promise<Result<null, ApiError>>;
    abstract uncheckCalendarTask(
        calendarTaskId: string,
        scheduledOn: string,
    ): Promise<Result<null, ApiError>>;
}
