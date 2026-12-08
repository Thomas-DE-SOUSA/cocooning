import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { CalendarTasksGateway } from '../../domain/ports/calendar-tasks.gateway';

// R17: the occurrence of scheduledOn back to do; a catch-up keeps its new start (R18).
export class UncheckCalendarTaskUseCase {
    constructor(private readonly calendarTasksGateway: CalendarTasksGateway) {}

    execute(
        calendarTaskId: string,
        scheduledOn: string,
    ): Promise<Result<null, ApiError>> {
        return this.calendarTasksGateway.uncheck(calendarTaskId, scheduledOn);
    }
}
