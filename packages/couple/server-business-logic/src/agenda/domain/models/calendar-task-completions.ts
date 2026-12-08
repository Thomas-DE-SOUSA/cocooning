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

const recurrenceAfter = (
    details: CalendarTaskDetails,
    { scheduledOn, doneOn }: CalendarTaskCheck,
    today: string,
): CalendarTaskDetails => {
    const isCatchUp = doneOn === today && scheduledOn < today;
    if (!isCatchUp) return details;
    return { ...details, recurrence: details.recurrence.restartOn(today) };
};

// R17, R18: one completion more, by day. A real catch-up (done today, after the day it fell) restarts the series today
// and completes today's occurrence: the late one now falls before the start and no longer exists.
// A series already over does not restart, so its catch-up stays on the day it fell.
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
    const next = recurrenceAfter(details, check, today);
    const restarted = next.recurrence.anchorOn !== details.recurrence.anchorOn;
    const added = CalendarTaskCompletion.record(
        restarted ? today : check.scheduledOn,
        check.doneOn,
        userId,
        now,
    );
    return {
        details: next,
        completions: [...completions, added].sort(byDay),
    };
};

export const withoutCompletionOn = (
    completions: ReadonlyArray<CalendarTaskCompletion>,
    scheduledOn: string,
): ReadonlyArray<CalendarTaskCompletion> =>
    completions.filter((completion) => completion.scheduledOn !== scheduledOn);
