import { addDays } from '@cocooning/shared-kernel/utils';
import type { CalendarTaskRecurrenceProps } from '../value-objects/calendar-task-recurrence.vo';
import { followingDayOf, isOccurrence } from './calendar-task-occurrences';

const occurrencesFrom = (
    recurrence: CalendarTaskRecurrenceProps,
    from: string,
    dayCount: number,
): ReadonlyArray<string> =>
    Array.from({ length: dayCount }, (_unused, index) =>
        addDays(from, index),
    ).filter((day) => isOccurrence(recurrence, day));

describe('Feature: the days a task falls (R15)', () => {
    it('falls every other day from its first day, never before', () => {
        const everyOtherDay = {
            intervalDays: 2,
            anchorOn: '2026-12-07',
            endsOn: null,
        };
        expect(occurrencesFrom(everyOtherDay, '2026-12-05', 8)).toEqual([
            '2026-12-07',
            '2026-12-09',
            '2026-12-11',
        ]);
    });

    it('falls every three days across the end of a month and of a year', () => {
        const everyThreeDays = {
            intervalDays: 3,
            anchorOn: '2026-12-28',
            endsOn: null,
        };
        expect(occurrencesFrom(everyThreeDays, '2026-12-28', 10)).toEqual([
            '2026-12-28',
            '2026-12-31',
            '2027-01-03',
            '2027-01-06',
        ]);
    });

    it('falls every day up to its last day included', () => {
        const untilWednesday = {
            intervalDays: 1,
            anchorOn: '2026-12-07',
            endsOn: '2026-12-09',
        };
        expect(occurrencesFrom(untilWednesday, '2026-12-06', 6)).toEqual([
            '2026-12-07',
            '2026-12-08',
            '2026-12-09',
        ]);
    });

    it('falls across the change to summer time on the same rhythm', () => {
        const weekly = {
            intervalDays: 7,
            anchorOn: '2027-03-22',
            endsOn: null,
        };
        expect(occurrencesFrom(weekly, '2027-03-22', 15)).toEqual([
            '2027-03-22',
            '2027-03-29',
            '2027-04-05',
        ]);
    });
});

describe('Feature: the day an occurrence gives way (R18)', () => {
    it('is the day the next one would fall, even past the last day', () => {
        const recurrence = {
            intervalDays: 3,
            anchorOn: '2026-12-07',
            endsOn: '2026-12-07',
        };
        expect(followingDayOf(recurrence, '2026-12-07')).toBe('2026-12-10');
    });
});
