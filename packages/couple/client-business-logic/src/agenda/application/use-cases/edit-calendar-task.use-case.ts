import type { CalendarTaskResponse } from '@cocooning/couple-contract/agenda';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { CalendarTasksGateway } from '../../domain/ports/calendar-tasks.gateway';
import { toEditCalendarTaskRequest } from '../mappers/calendar-task-request.mapper';
import type { CalendarTaskForm } from '../schemas/calendar-task-form.zod';

// R19: the whole form changes every occurrence to come; isOwner says whether the partner who filled it is the author.
export class EditCalendarTaskUseCase {
    constructor(private readonly calendarTasksGateway: CalendarTasksGateway) {}

    execute(
        calendarTaskId: string,
        form: CalendarTaskForm,
        isOwner: boolean,
    ): Promise<Result<CalendarTaskResponse, ApiError>> {
        return this.calendarTasksGateway.edit(
            calendarTaskId,
            toEditCalendarTaskRequest(form, isOwner),
        );
    }
}
