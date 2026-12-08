import type { EventPublishingService } from '@cocooning/shared-kernel/application';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import type { CalendarTaskRepository } from '../../domain/ports/calendar-task.repository';
import type { CalendarTaskReminderService } from '../../domain/services/calendar-task-reminder.service';

// Run by the scheduled task of the API, without a partner: no context, no command.
export class RemindCalendarTasksUseCase {
    constructor(
        private readonly calendarTaskRepository: CalendarTaskRepository,
        private readonly calendarTaskReminderService: CalendarTaskReminderService,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly eventPublishingService: EventPublishingService,
    ) {}

    // R21: reminds every task of every couple due now, once a day, in one write.
    async execute(): Promise<void> {
        const now = this.dateTimeProvider.now();
        const reminded =
            await this.calendarTaskReminderService.remindDueTasks(now);
        await this.calendarTaskRepository.saveReminders(reminded);
        await this.eventPublishingService.publishAndClear(reminded);
    }
}
