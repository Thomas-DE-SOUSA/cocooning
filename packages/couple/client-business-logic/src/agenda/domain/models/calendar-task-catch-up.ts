import { addDays } from '@cocooning/shared-kernel/utils';
import { recurrenceAfterCheck } from './calendar-task-check';
import {
    type CalendarTaskRecurrence,
    firstOccurrenceFrom,
} from './calendar-task-occurrences';

export type CalendarTaskCatchUpAnswer = {
    readonly doneOn: string;
    readonly nextOn: string | null;
};

// « Faite quand ? » for a late occurrence: the day it fell (nothing moves) or today (the next ones restart from today).
export type CalendarTaskCatchUp = {
    readonly scheduledOn: string;
    readonly isYesterday: boolean;
    readonly onScheduledDay: CalendarTaskCatchUpAnswer;
    readonly onToday: CalendarTaskCatchUpAnswer;
};

const answerOf = (
    recurrence: CalendarTaskRecurrence,
    scheduledOn: string,
    doneOn: string,
    today: string,
): CalendarTaskCatchUpAnswer => ({
    doneOn,
    nextOn: firstOccurrenceFrom(
        recurrenceAfterCheck(recurrence, { scheduledOn, doneOn }, today),
        addDays(today, 1),
    ),
});

// R18: the two answers and, for each, the next occurrence after today (« la prochaine passe au vendredi 11 »).
export const presentCatchUp = (
    recurrence: CalendarTaskRecurrence,
    scheduledOn: string,
    today: string,
): CalendarTaskCatchUp => ({
    scheduledOn,
    isYesterday: scheduledOn === addDays(today, -1),
    onScheduledDay: answerOf(recurrence, scheduledOn, scheduledOn, today),
    onToday: answerOf(recurrence, scheduledOn, today, today),
});
