import {
    type DayTask,
    isCheckable,
    presentDayTasks,
} from '@cocooning/couple-client-business-logic/agenda';
import type { CalendarTaskResponse } from '@cocooning/couple-contract/agenda';
import type {
    AgendaDayTasks,
    AgendaTaskItem,
} from '../view-models/agenda-task.view-model';
import { AudiencePillEnum } from '../view-models/event-tint.view-model';
import { presentWeekday } from './day-label.presenter';

export type AgendaTaskReader = {
    readonly tasks: readonly CalendarTaskResponse[];
    readonly viewerId: string | null;
    readonly today: string;
};

const NO_TASKS: AgendaDayTasks = { items: [], doneCount: 0, totalCount: 0 };

// « 8:12 » rather than « 08:12 » under a checked task (R17).
const withoutLeadingZero = (time: string): string => time.replace(/^0/, '');

const toItem = (
    task: DayTask,
    recurrenceOf: (calendarTaskId: string) => CalendarTaskResponse,
    today: string,
): AgendaTaskItem => ({
    ...task,
    completion:
        task.completion === null
            ? null
            : {
                  ...task.completion,
                  doneAt: withoutLeadingZero(task.completion.doneAt),
              },
    pill: task.isPrivate ? AudiencePillEnum.PRIVATE : task.audience,
    late:
        task.late === null
            ? null
            : {
                  isYesterday: task.late.isYesterday,
                  weekday: presentWeekday(task.scheduledOn),
              },
    isCheckable:
        task.completion !== null ||
        isCheckable(recurrenceOf(task.calendarTaskId), task.scheduledOn, today),
});

// R16: « À faire » of a day and its « N sur M »; today, the late occurrences first (R18).
export function presentAgendaDayTasks(
    { tasks, viewerId, today }: AgendaTaskReader,
    day: string,
): AgendaDayTasks {
    if (viewerId === null) return NO_TASKS;
    const byId = new Map(tasks.map((task) => [task.calendarTaskId, task]));
    const recurrenceOf = (calendarTaskId: string) => {
        const task = byId.get(calendarTaskId);
        if (task === undefined) throw new Error('Calendar task not read');
        return task;
    };
    const dayTasks = presentDayTasks(tasks, day, today, viewerId);
    return {
        items: dayTasks.tasks.map((task) => toItem(task, recurrenceOf, today)),
        doneCount: dayTasks.doneCount,
        totalCount: dayTasks.totalCount,
    };
}
