import type { EventPublishingService } from '@cocooning/shared-kernel/application';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import type { CalendarTaskRepository } from '../../domain/ports/calendar-task.repository';
import type { CalendarTaskPreconditionService } from '../../domain/services/calendar-task-precondition.service';
import {
    type CalendarTaskView,
    toCalendarTaskView,
} from '../mappers/calendar-task-view.mapper';

export type CheckCalendarTaskCommand = {
    readonly calendarTaskId: string;
    readonly scheduledOn: string;
    readonly doneOn: string;
};

// R17, R18: either partner checks an occurrence of a task they see; checking it again changes nothing.
export class CheckCalendarTaskUseCase {
    constructor(
        private readonly calendarTaskRepository: CalendarTaskRepository,
        private readonly calendarTaskPreconditionService: CalendarTaskPreconditionService,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly eventPublishingService: EventPublishingService,
    ) {}

    async execute(
        context: ExecutionContext,
        command: CheckCalendarTaskCommand,
    ): Promise<CalendarTaskView> {
        const calendarTask =
            await this.calendarTaskPreconditionService.loadVisibleCalendarTask(
                context,
                command.calendarTaskId,
            );
        const now = this.dateTimeProvider.now();
        calendarTask.check(context.userId, command, now);
        await this.calendarTaskRepository.save(calendarTask);
        await this.eventPublishingService.publishAndClear([calendarTask]);
        return toCalendarTaskView(calendarTask, context.userId, now);
    }
}
