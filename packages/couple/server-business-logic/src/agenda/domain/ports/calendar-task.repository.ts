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
}
