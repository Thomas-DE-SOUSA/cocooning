import { AgendaExceptionCodeEnum } from '@cocooning/couple-contract/agenda';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { AgendaException } from '../exceptions/agenda.exception';
import type { CalendarTask } from '../models/calendar-task.aggregate';
import type { CalendarTaskRepository } from '../ports/calendar-task.repository';

export class CalendarTaskPreconditionService {
    constructor(
        private readonly calendarTaskRepository: CalendarTaskRepository,
    ) {}

    // R20: unknown, deleted, of another couple or private to the other partner, the answer is the same.
    async loadVisibleCalendarTask(
        context: ExecutionContext,
        calendarTaskId: string,
    ): Promise<CalendarTask> {
        const calendarTask = await this.calendarTaskRepository.findVisibleById(
            context.coupleId,
            context.userId,
            calendarTaskId,
        );
        if (calendarTask !== null) return calendarTask;
        throw new AgendaException({
            code: AgendaExceptionCodeEnum.CALENDAR_TASK_NOT_FOUND,
            message: 'Calendar task not found',
        });
    }
}
