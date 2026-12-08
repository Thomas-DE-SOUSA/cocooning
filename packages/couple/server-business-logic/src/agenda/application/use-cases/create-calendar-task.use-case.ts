import type { CalendarEventVisibility } from '@cocooning/couple-shared-kernel/enums';
import type { EventPublishingService } from '@cocooning/shared-kernel/application';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import { CalendarTask } from '../../domain/models/calendar-task.aggregate';
import type { CalendarTaskRepository } from '../../domain/ports/calendar-task.repository';
import {
    type CalendarTaskDetailsInput,
    createCalendarTaskDetails,
} from '../../domain/value-objects/calendar-task-details';
import {
    type CalendarTaskView,
    toCalendarTaskView,
} from '../mappers/calendar-task-view.mapper';

export type CreateCalendarTaskCommand = CalendarTaskDetailsInput & {
    readonly visibility: CalendarEventVisibility;
};

// R15, R20, R21: a task of the couple, notifying nobody.
export class CreateCalendarTaskUseCase {
    constructor(
        private readonly calendarTaskRepository: CalendarTaskRepository,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly eventPublishingService: EventPublishingService,
    ) {}

    async execute(
        context: ExecutionContext,
        command: CreateCalendarTaskCommand,
    ): Promise<CalendarTaskView> {
        const details = createCalendarTaskDetails(command);
        const now = this.dateTimeProvider.now();
        const calendarTask = CalendarTask.create(
            {
                coupleId: context.coupleId,
                ownerId: context.userId,
                details,
                visibility: command.visibility,
            },
            now,
        );
        await this.calendarTaskRepository.save(calendarTask);
        await this.eventPublishingService.publishAndClear([calendarTask]);
        return toCalendarTaskView(calendarTask, context.userId, now);
    }
}
