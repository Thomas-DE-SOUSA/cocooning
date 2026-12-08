import {
    type CalendarTaskRecurrence,
    followingDayOf,
    isOccurrence,
} from './calendar-task-occurrences';

export type CalendarTaskCheck = {
    readonly scheduledOn: string;
    readonly doneOn: string;
};

// R17, R18, as CalendarTaskCompletionValidator of the API: a day the task falls, come, not yet replaced by the next one.
export const isCheckable = (
    recurrence: CalendarTaskRecurrence,
    scheduledOn: string,
    today: string,
): boolean =>
    isOccurrence(recurrence, scheduledOn) &&
    scheduledOn <= today &&
    followingDayOf(recurrence, scheduledOn) > today;

// R18, as recordCompletion of the API: done today after the day it fell restarts the series today, unless it is over;
// the API then stores the completion under today, the first occurrence of the restarted series.
export const recurrenceAfterCheck = (
    recurrence: CalendarTaskRecurrence,
    { scheduledOn, doneOn }: CalendarTaskCheck,
    today: string,
): CalendarTaskRecurrence => {
    const isCatchUp = doneOn === today && scheduledOn < today;
    const isOver = recurrence.endsOn !== null && today > recurrence.endsOn;
    if (!isCatchUp || isOver) return recurrence;
    return { ...recurrence, anchorOn: today };
};
