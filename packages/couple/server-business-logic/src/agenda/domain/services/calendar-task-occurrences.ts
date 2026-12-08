import { addDays, daysBetween } from '@cocooning/shared-kernel/utils';
import type { CalendarTaskRecurrenceProps } from '../value-objects/calendar-task-recurrence.vo';

// R15, decision 0076: the days a task falls are computed, never stored: anchorOn + k × intervalDays, k ≥ 0, up to endsOn.
export const isOccurrence = (
    { intervalDays, anchorOn, endsOn }: CalendarTaskRecurrenceProps,
    day: string,
): boolean =>
    day >= anchorOn &&
    (endsOn === null || day <= endsOn) &&
    daysBetween(anchorOn, day) % intervalDays === 0;

// R18: the day an occurrence gives way to the next one, whether the series goes on or not.
export const followingDayOf = (
    { intervalDays }: CalendarTaskRecurrenceProps,
    occurrence: string,
): string => addDays(occurrence, intervalDays);
