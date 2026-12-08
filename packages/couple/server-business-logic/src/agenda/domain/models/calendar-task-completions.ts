import {
    type CalendarTaskCheck,
    CalendarTaskCompletionValidator,
} from '../services/calendar-task-completion.validator';
import { parisDayOf } from '../value-objects/calendar-day';
import type { CalendarTaskDetails } from '../value-objects/calendar-task-details';
import { CalendarTaskCompletion } from './calendar-task-completion.entity';

type CompletedState = {
    readonly details: CalendarTaskDetails;
    readonly completions: ReadonlyArray<CalendarTaskCompletion>;
};

export const hasCompletionOn = (
    completions: ReadonlyArray<CalendarTaskCompletion>,
    scheduledOn: string,
): boolean =>
    completions.some((completion) => completion.scheduledOn === scheduledOn);

const byDay = (
    left: CalendarTaskCompletion,
    right: CalendarTaskCompletion,
): number => left.scheduledOn.localeCompare(right.scheduledOn);

// R17, R18: one completion more, by day; a real catch-up (done today, after the day it fell) restarts the series today.
export const recordCompletion = (
    { details, completions }: CompletedState,
    userId: string,
    check: CalendarTaskCheck,
    now: Date,
): CompletedState => {
    const today = parisDayOf(now);
    CalendarTaskCompletionValidator.ensureCheckable(
        details.recurrence,
        check,
        today,
    );
    const { scheduledOn, doneOn } = check;
    const added = CalendarTaskCompletion.record(
        scheduledOn,
        doneOn,
        userId,
        now,
    );
    const isCatchUp = doneOn === today && scheduledOn < today;
    return {
        details: isCatchUp
            ? { ...details, recurrence: details.recurrence.restartOn(today) }
            : details,
        completions: [...completions, added].sort(byDay),
    };
};

export const withoutCompletionOn = (
    completions: ReadonlyArray<CalendarTaskCompletion>,
    scheduledOn: string,
): ReadonlyArray<CalendarTaskCompletion> =>
    completions.filter((completion) => completion.scheduledOn !== scheduledOn);
