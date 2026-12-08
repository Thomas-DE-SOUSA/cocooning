import type { CalendarTaskResponse } from '@cocooning/couple-contract/agenda';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { CalendarTasksGateway } from '../../domain/ports/calendar-tasks.gateway';

export type CheckCalendarTaskCommand = {
    readonly calendarTaskId: string;
    readonly scheduledOn: string;
    readonly doneOn: string;
};

// R17, R18: the occurrence of scheduledOn done on doneOn, that day or today; the API restarts the series on a catch-up.
export class CheckCalendarTaskUseCase {
    constructor(private readonly calendarTasksGateway: CalendarTasksGateway) {}

    execute({
        calendarTaskId,
        scheduledOn,
        doneOn,
    }: CheckCalendarTaskCommand): Promise<
        Result<CalendarTaskResponse, ApiError>
    > {
        return this.calendarTasksGateway.check(
            calendarTaskId,
            scheduledOn,
            doneOn,
        );
    }
}
