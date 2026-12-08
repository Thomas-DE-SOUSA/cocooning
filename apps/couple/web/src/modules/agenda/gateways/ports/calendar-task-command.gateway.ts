import type { CheckCalendarTaskCommand } from '@cocooning/couple-client-business-logic/agenda';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { Result } from '@cocooning/shared-kernel/utils';

// The writes of the task rows; the page reads the agenda again after each one (decision 0036).
export abstract class CalendarTaskCommandGateway {
    abstract checkCalendarTask(
        command: CheckCalendarTaskCommand,
    ): Promise<Result<null, ApiError>>;
    abstract uncheckCalendarTask(
        calendarTaskId: string,
        scheduledOn: string,
    ): Promise<Result<null, ApiError>>;
}
