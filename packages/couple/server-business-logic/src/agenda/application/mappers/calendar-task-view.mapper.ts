import type {
    CalendarEventAudience,
    CalendarEventVisibility,
} from '@cocooning/couple-shared-kernel/enums';
import { CALENDAR_TASK_COMPLETION_WINDOW_DAYS } from '@cocooning/couple-shared-kernel/limits';
import type { CalendarTaskCompletionSnapshot } from '../../domain/models/calendar-task-completion.entity';
import type { CalendarTask } from '../../domain/models/calendar-task.aggregate';
import { addDays } from '@cocooning/shared-kernel/utils';
import { parisDayOf } from '../../domain/value-objects/calendar-day';

export type CalendarTaskCompletionView = {
    readonly scheduledOn: string;
    readonly doneOn: string;
    readonly doneBy: string;
    readonly recordedAt: Date;
};

export type CalendarTaskView = {
    readonly calendarTaskId: string;
    readonly ownerId: string;
    readonly isOwner: boolean;
    readonly title: string;
    readonly audience: CalendarEventAudience;
    readonly visibility: CalendarEventVisibility;
    readonly intervalDays: number;
    readonly anchorOn: string;
    readonly endsOn: string | null;
    readonly reminderAt: string | null;
    readonly completions: ReadonlyArray<CalendarTaskCompletionView>;
    readonly updatedAt: Date;
};

const toCompletionView = (
    completion: CalendarTaskCompletionSnapshot,
): CalendarTaskCompletionView => ({
    ...completion,
    recordedAt: new Date(completion.recordedAt),
});

// The completions of the last CALENDAR_TASK_COMPLETION_WINDOW_DAYS days in Paris, enough for « À faire » and the month (R16, R18).
// isOwner tells the reader whether the visibility is theirs to change (R20); the audience is relative to the author.
export const toCalendarTaskView = (
    calendarTask: CalendarTask,
    readerId: string,
    now: Date,
): CalendarTaskView => {
    const { id, ownerId, completions, ...task } = calendarTask.toSnapshot();
    const since = addDays(
        parisDayOf(now),
        -CALENDAR_TASK_COMPLETION_WINDOW_DAYS,
    );
    return {
        calendarTaskId: id,
        ownerId,
        isOwner: ownerId === readerId,
        title: task.title,
        audience: task.audience,
        visibility: task.visibility,
        intervalDays: task.intervalDays,
        anchorOn: task.anchorOn,
        endsOn: task.endsOn,
        reminderAt: task.reminderAt,
        completions: completions
            .filter(({ scheduledOn }) => scheduledOn >= since)
            .map(toCompletionView),
        updatedAt: calendarTask.updatedAt,
    };
};

export const toCalendarTaskViews = (
    calendarTasks: ReadonlyArray<CalendarTask>,
    readerId: string,
    now: Date,
): ReadonlyArray<CalendarTaskView> =>
    calendarTasks.map((calendarTask) =>
        toCalendarTaskView(calendarTask, readerId, now),
    );
