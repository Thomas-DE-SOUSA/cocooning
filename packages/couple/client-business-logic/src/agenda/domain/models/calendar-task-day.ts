import type { CalendarTaskResponse } from '@cocooning/couple-contract/agenda';
import { CalendarEventVisibilityEnum } from '@cocooning/couple-shared-kernel/enums';
import { addDays } from '@cocooning/shared-kernel/utils';
import type { ViewerAudience } from '../enums/viewer-audience.enum';
import {
    completionOfDay,
    type DayTaskCompletion,
    toDayTaskCompletion,
} from './calendar-task-completion';
import { isOccurrence } from './calendar-task-occurrences';
import { toViewerAudience } from './viewer-audience';

// « Prévue hier » or « Prévue lundi »: an occurrence of an earlier day still waiting in « À faire » (R18).
export type DayTaskLateness = {
    readonly isYesterday: boolean;
};

export type DayTask = {
    readonly calendarTaskId: string;
    readonly title: string;
    readonly audience: ViewerAudience;
    readonly isPrivate: boolean;
    readonly intervalDays: number;
    readonly reminderAt: string | null;
    readonly scheduledOn: string;
    readonly late: DayTaskLateness | null;
    readonly completion: DayTaskCompletion | null;
};

export type DayReader = {
    readonly today: string;
    readonly viewerId: string;
};

// One row of « À faire »: who does it seen by the reader (R11), « Tous les N jours · heure », and its check (R17).
export const toDayTask = (
    task: CalendarTaskResponse,
    scheduledOn: string,
    { today, viewerId }: DayReader,
    isLate: boolean,
): DayTask => {
    const completion = completionOfDay(task.completions, scheduledOn);
    return {
        calendarTaskId: task.calendarTaskId,
        title: task.title,
        audience: toViewerAudience(task.audience, task.isOwner),
        isPrivate: task.visibility === CalendarEventVisibilityEnum.PRIVATE,
        intervalDays: task.intervalDays,
        reminderAt: task.reminderAt,
        scheduledOn,
        late: isLate
            ? { isYesterday: scheduledOn === addDays(today, -1) }
            : null,
        completion:
            completion === null
                ? null
                : toDayTaskCompletion(completion, viewerId),
    };
};

export const presentTasksOfDay = (
    tasks: ReadonlyArray<CalendarTaskResponse>,
    day: string,
    reader: DayReader,
): ReadonlyArray<DayTask> =>
    tasks
        .filter((task) => isOccurrence(task, day))
        .map((task) => toDayTask(task, day, reader, false));
