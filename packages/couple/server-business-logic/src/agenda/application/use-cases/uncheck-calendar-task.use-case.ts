import type { EventPublishingService } from '@cocooning/shared-kernel/application';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import type { CalendarTaskRepository } from '../../domain/ports/calendar-task.repository';
import type { CalendarTaskPreconditionService } from '../../domain/services/calendar-task-precondition.service';

export type UncheckCalendarTaskCommand = {
    readonly calendarTaskId: string;
    readonly scheduledOn: string;
};

// R17: either partner unchecks an occurrence; the series does not move back after a catch-up.
export class UncheckCalendarTaskUseCase {
    constructor(
        private readonly calendarTaskRepository: CalendarTaskRepository,
        private readonly calendarTaskPreconditionService: CalendarTaskPreconditionService,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly eventPublishingService: EventPublishingService,
    ) {}

    async execute(
        context: ExecutionContext,
        command: UncheckCalendarTaskCommand,
    ): Promise<void> {
        const calendarTask =
            await this.calendarTaskPreconditionService.loadVisibleCalendarTask(
                context,
                command.calendarTaskId,
            );
        calendarTask.uncheck(
            context.userId,
            command.scheduledOn,
            this.dateTimeProvider.now(),
        );
        await this.calendarTaskRepository.save(calendarTask);
        await this.eventPublishingService.publishAndClear([calendarTask]);
    }
}
