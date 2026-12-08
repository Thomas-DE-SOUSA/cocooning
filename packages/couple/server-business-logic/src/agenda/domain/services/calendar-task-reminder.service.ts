import type { CalendarTask } from '../models/calendar-task.aggregate';
import type { CalendarTaskRepository } from '../ports/calendar-task.repository';
import { parisMomentOf } from './calendar-task-reminder';

export class CalendarTaskReminderService {
    constructor(
        private readonly calendarTaskRepository: CalendarTaskRepository,
    ) {}

    // R21: one read of the tasks whose hour has come today in Paris, of every couple; each reminds itself if due.
    async remindDueTasks(now: Date): Promise<ReadonlyArray<CalendarTask>> {
        const { day, time } = parisMomentOf(now);
        const candidates =
            await this.calendarTaskRepository.findWithReminderDue(day, time);
        candidates.forEach((calendarTask) => calendarTask.remind(now));
        return candidates.filter((calendarTask) =>
            calendarTask.hasUncommittedEvents(),
        );
    }
}
