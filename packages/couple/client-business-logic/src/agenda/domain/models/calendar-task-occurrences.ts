import { addDays, daysBetween } from '@cocooning/shared-kernel/utils';

// The fields of CalendarTaskResponse the occurrences come from (R15).
export type CalendarTaskRecurrence = {
    readonly intervalDays: number;
    readonly anchorOn: string;
    readonly endsOn: string | null;
};

const isWithinSeries = (
    { endsOn }: CalendarTaskRecurrence,
    day: string,
): boolean => endsOn === null || day <= endsOn;

// R15, the same rule as the API (isOccurrence of the agenda domain): anchorOn + k × intervalDays, k ≥ 0, up to endsOn.
export const isOccurrence = (
    recurrence: CalendarTaskRecurrence,
    day: string,
): boolean =>
    day >= recurrence.anchorOn &&
    isWithinSeries(recurrence, day) &&
    daysBetween(recurrence.anchorOn, day) % recurrence.intervalDays === 0;

// R18, the same rule as the API (followingDayOf): the day an occurrence gives way, whether the series goes on or not.
export const followingDayOf = (
    { intervalDays }: CalendarTaskRecurrence,
    occurrence: string,
): string => addDays(occurrence, intervalDays);

// The first occurrence on day or after it, null once the series is over.
export const firstOccurrenceFrom = (
    recurrence: CalendarTaskRecurrence,
    day: string,
): string | null => {
    const { intervalDays, anchorOn } = recurrence;
    const steps =
        day <= anchorOn
            ? 0
            : Math.ceil(daysBetween(anchorOn, day) / intervalDays);
    const occurrence = addDays(anchorOn, steps * intervalDays);
    return isWithinSeries(recurrence, occurrence) ? occurrence : null;
};

// The last occurrence strictly before day, null when the series had not started.
export const lastOccurrenceBefore = (
    recurrence: CalendarTaskRecurrence,
    day: string,
): string | null => {
    const { intervalDays, anchorOn, endsOn } = recurrence;
    const yesterday = addDays(day, -1);
    const last = endsOn !== null && endsOn < yesterday ? endsOn : yesterday;
    if (last < anchorOn) return null;
    const steps = Math.floor(daysBetween(anchorOn, last) / intervalDays);
    return addDays(anchorOn, steps * intervalDays);
};
