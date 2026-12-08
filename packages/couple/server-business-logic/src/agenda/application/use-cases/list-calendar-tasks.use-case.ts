import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import type { CalendarTaskRepository } from '../../domain/ports/calendar-task.repository';
import {
    type CalendarTaskView,
    toCalendarTaskViews,
} from '../mappers/calendar-task-view.mapper';

// R16, R20: the shared tasks of the couple and the partner's own private tasks, with their recent completions.
export class ListCalendarTasksUseCase {
    constructor(
        private readonly calendarTaskRepository: CalendarTaskRepository,
        private readonly dateTimeProvider: DateTimeProvider,
    ) {}

    async execute(
        context: ExecutionContext,
    ): Promise<ReadonlyArray<CalendarTaskView>> {
        const calendarTasks = await this.calendarTaskRepository.findVisible(
            context.coupleId,
            context.userId,
        );
        return toCalendarTaskViews(
            calendarTasks,
            context.userId,
            this.dateTimeProvider.now(),
        );
    }
}
