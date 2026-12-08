import type { CalendarTaskResponse } from '@cocooning/couple-contract/agenda';
import {
    completionOfDay,
    recordedParisDayOf,
} from './calendar-task-completion';
import { type DayReader, type DayTask, toDayTask } from './calendar-task-day';
import {
    followingDayOf,
    lastOccurrenceBefore,
} from './calendar-task-occurrences';

// R18: the last occurrence before today, until the next one comes; once checked today, it stays shown as done.
const lateOccurrenceOf = (
    task: CalendarTaskResponse,
    today: string,
): string | null => {
    const occurrence = lastOccurrenceBefore(task, today);
    if (occurrence === null || followingDayOf(task, occurrence) <= today) {
        return null;
    }
    const completion = completionOfDay(task.completions, occurrence);
    if (completion !== null && recordedParisDayOf(completion) !== today) {
        return null;
    }
    return occurrence;
};

export const presentLateTasks = (
    tasks: ReadonlyArray<CalendarTaskResponse>,
    reader: DayReader,
): ReadonlyArray<DayTask> =>
    tasks.flatMap((task) => {
        const occurrence = lateOccurrenceOf(task, reader.today);
        return occurrence === null
            ? []
            : [toDayTask(task, occurrence, reader, true)];
    });
