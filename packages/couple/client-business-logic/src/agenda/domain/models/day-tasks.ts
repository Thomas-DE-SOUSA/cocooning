import type { CalendarTaskResponse } from '@cocooning/couple-contract/agenda';
import { type DayTask, presentTasksOfDay } from './calendar-task-day';
import { presentLateTasks } from './calendar-task-late';
import { occurrencesBetween } from './calendar-task-schedule';

// « À faire » and its « N sur M » (R16): today, the late occurrences come first (R18).
export type DayTasks = {
    readonly tasks: ReadonlyArray<DayTask>;
    readonly doneCount: number;
    readonly totalCount: number;
};

export const presentDayTasks = (
    tasks: ReadonlyArray<CalendarTaskResponse>,
    day: string,
    today: string,
    viewerId: string,
): DayTasks => {
    const reader = { today, viewerId };
    const late = day === today ? presentLateTasks(tasks, reader) : [];
    const shown = [...late, ...presentTasksOfDay(tasks, day, reader)];
    return {
        tasks: shown,
        doneCount: shown.filter((task) => task.completion !== null).length,
        totalCount: shown.length,
    };
};

// The ring under each day of the month that has at least one occurrence (R16), in the order of the days.
export const presentTaskDays = (
    tasks: ReadonlyArray<CalendarTaskResponse>,
    from: string,
    to: string,
): ReadonlyArray<string> =>
    [
        ...new Set(tasks.flatMap((task) => occurrencesBetween(task, from, to))),
    ].sort();
