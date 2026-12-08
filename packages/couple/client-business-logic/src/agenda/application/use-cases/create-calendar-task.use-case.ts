import type { CalendarTaskResponse } from '@cocooning/couple-contract/agenda';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { CalendarTasksGateway } from '../../domain/ports/calendar-tasks.gateway';
import { toCreateCalendarTaskRequest } from '../mappers/calendar-task-request.mapper';
import type { CalendarTaskForm } from '../schemas/calendar-task-form.zod';

// R15, R20: a new task of the couple, owned by its author, shared unless « rien que pour moi ».
export class CreateCalendarTaskUseCase {
    constructor(private readonly calendarTasksGateway: CalendarTasksGateway) {}

    execute(
        form: CalendarTaskForm,
    ): Promise<Result<CalendarTaskResponse, ApiError>> {
        return this.calendarTasksGateway.create(
            toCreateCalendarTaskRequest(form),
        );
    }
}
