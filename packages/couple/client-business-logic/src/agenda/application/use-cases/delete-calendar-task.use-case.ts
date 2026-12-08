import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { CalendarTasksGateway } from '../../domain/ports/calendar-tasks.gateway';

// R19: either partner deletes a shared task, only the author a private one.
export class DeleteCalendarTaskUseCase {
    constructor(private readonly calendarTasksGateway: CalendarTasksGateway) {}

    execute(calendarTaskId: string): Promise<Result<null, ApiError>> {
        return this.calendarTasksGateway.delete(calendarTaskId);
    }
}
