import { addDays } from '@cocooning/shared-kernel/utils';
import {
    type CalendarTaskRecurrence,
    firstOccurrenceFrom,
} from './calendar-task-occurrences';

const occurrencesWhile = (
    recurrence: CalendarTaskRecurrence,
    from: string,
    keeps: (occurrence: string, count: number) => boolean,
): ReadonlyArray<string> => {
    const occurrences: string[] = [];
    for (
        let day = firstOccurrenceFrom(recurrence, from);
        day !== null && keeps(day, occurrences.length);
        day = firstOccurrenceFrom(recurrence, addDays(day, 1))
    ) {
        occurrences.push(day);
    }
    return occurrences;
};

// « Prochaines fois : jeudi 10, samedi 12, lundi 14 »: the next count occurrences on from or after it (R15).
export const nextOccurrences = (
    recurrence: CalendarTaskRecurrence,
    from: string,
    count: number,
): ReadonlyArray<string> =>
    occurrencesWhile(recurrence, from, (_day, taken) => taken < count);

// The occurrences of a range of days, from and to included (R16).
export const occurrencesBetween = (
    recurrence: CalendarTaskRecurrence,
    from: string,
    to: string,
): ReadonlyArray<string> =>
    occurrencesWhile(recurrence, from, (day) => day <= to);
