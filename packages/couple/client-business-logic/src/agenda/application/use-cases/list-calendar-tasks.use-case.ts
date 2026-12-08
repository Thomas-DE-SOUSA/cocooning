import type { CalendarTaskListResponse } from '@cocooning/couple-contract/agenda';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { CalendarTasksGateway } from '../../domain/ports/calendar-tasks.gateway';

// R16, R20: the tasks I may see, with their completions of the last days, in creation order.
export class ListCalendarTasksUseCase {
    constructor(private readonly calendarTasksGateway: CalendarTasksGateway) {}

    execute(): Promise<Result<CalendarTaskListResponse, ApiError>> {
        return this.calendarTasksGateway.list();
    }
}
