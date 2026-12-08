import type { CalendarTask } from '../models/calendar-task.aggregate';

// Visibility is filtered by the query, never in memory (core-backend.md rule 12): another partner's private task is not found (R20).
// A task is read whole, with every completion.
export abstract class CalendarTaskRepository {
    abstract save(calendarTask: CalendarTask): Promise<void>;
    abstract findVisibleById(
        coupleId: string,
        userId: string,
        calendarTaskId: string,
    ): Promise<CalendarTask | null>;
    // In creation order.
    abstract findVisible(
        coupleId: string,
        userId: string,
    ): Promise<ReadonlyArray<CalendarTask>>;
    // R21, the read across couples of the scheduled reminder: the live tasks whose reminder hour (HH:MM, Paris)
    // is at most time and not yet sent on day; the occurrence and the completion are the aggregate's to check.
    abstract findWithReminderDue(
        day: string,
        time: string,
    ): Promise<ReadonlyArray<CalendarTask>>;
    // R21: the reminder day of each task and its event, in one transaction; each write is scoped by its own coupleId.
    abstract saveReminders(
        calendarTasks: ReadonlyArray<CalendarTask>,
    ): Promise<void>;
}
