import type { EventPublishingService } from '@cocooning/shared-kernel/application';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import type { CalendarTaskRepository } from '../../domain/ports/calendar-task.repository';
import type { CalendarTaskPreconditionService } from '../../domain/services/calendar-task-precondition.service';
import { createCalendarTaskDetails } from '../../domain/value-objects/calendar-task-details';
import {
    type CalendarTaskView,
    toCalendarTaskView,
} from '../mappers/calendar-task-view.mapper';
import type { CreateCalendarTaskCommand } from './create-calendar-task.use-case';

// R19: every field is sent again, as at creation.
export type EditCalendarTaskCommand = CreateCalendarTaskCommand & {
    readonly calendarTaskId: string;
};

export class EditCalendarTaskUseCase {
    constructor(
        private readonly calendarTaskRepository: CalendarTaskRepository,
        private readonly calendarTaskPreconditionService: CalendarTaskPreconditionService,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly eventPublishingService: EventPublishingService,
    ) {}

    async execute(
        context: ExecutionContext,
        command: EditCalendarTaskCommand,
    ): Promise<CalendarTaskView> {
        const calendarTask =
            await this.calendarTaskPreconditionService.loadVisibleCalendarTask(
                context,
                command.calendarTaskId,
            );
        const details = createCalendarTaskDetails(command);
        const now = this.dateTimeProvider.now();
        calendarTask.edit(context.userId, details, command.visibility, now);
        await this.calendarTaskRepository.save(calendarTask);
        await this.eventPublishingService.publishAndClear([calendarTask]);
        return toCalendarTaskView(calendarTask, context.userId, now);
    }
}
