import {
    firstOccurrenceFrom,
    followingDayOf,
    isOccurrence,
    lastOccurrenceBefore,
} from './calendar-task-occurrences';
import { nextOccurrences, occurrencesBetween } from './calendar-task-schedule';

const EVERY_THREE_DAYS = {
    intervalDays: 3,
    anchorOn: '2026-12-07',
    endsOn: null,
};
const UNTIL_WEDNESDAY = {
    intervalDays: 1,
    anchorOn: '2026-12-07',
    endsOn: '2026-12-09',
};

describe('Feature: the days a task falls, as the API computes them (R15)', () => {
    it('falls every other day from its first day, never before', () => {
        const everyOtherDay = { ...EVERY_THREE_DAYS, intervalDays: 2 };
        expect(
            occurrencesBetween(everyOtherDay, '2026-12-05', '2026-12-12'),
        ).toEqual(['2026-12-07', '2026-12-09', '2026-12-11']);
    });

    it('falls every three days across the end of a month and of a year', () => {
        const recurrence = { ...EVERY_THREE_DAYS, anchorOn: '2026-12-28' };
        expect(nextOccurrences(recurrence, '2026-12-28', 4)).toEqual([
            '2026-12-28',
            '2026-12-31',
            '2027-01-03',
            '2027-01-06',
        ]);
    });

    it('falls every day up to its last day included', () => {
        expect(nextOccurrences(UNTIL_WEDNESDAY, '2026-12-01', 5)).toEqual([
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
        expect(occurrencesBetween(weekly, '2027-03-22', '2027-04-05')).toEqual([
            '2027-03-22',
            '2027-03-29',
            '2027-04-05',
        ]);
    });

    it.each([
        ['its first day', '2026-12-07', true],
        ['three days later', '2026-12-10', true],
        ['a day between', '2026-12-08', false],
        ['the day before it starts', '2026-12-04', false],
    ])('tells whether it falls on %s', (_label, day, expected) => {
        expect(isOccurrence(EVERY_THREE_DAYS, day)).toBe(expected);
    });

    it('does not fall after its last day', () => {
        expect(isOccurrence(UNTIL_WEDNESDAY, '2026-12-10')).toBe(false);
    });
});

describe('Feature: the occurrences around a day', () => {
    it.each([
        ['before the first day', '2026-12-01', '2026-12-07'],
        ['on an occurrence', '2026-12-10', '2026-12-10'],
        ['between two occurrences', '2026-12-11', '2026-12-13'],
    ])('finds the first one on or after a day %s', (_label, day, expected) => {
        expect(firstOccurrenceFrom(EVERY_THREE_DAYS, day)).toBe(expected);
    });

    it('finds no first one once the series is over', () => {
        expect(firstOccurrenceFrom(UNTIL_WEDNESDAY, '2026-12-10')).toBeNull();
    });

    it.each([
        ['on the first day', '2026-12-07', null],
        ['the day after an occurrence', '2026-12-08', '2026-12-07'],
        ['on an occurrence', '2026-12-10', '2026-12-07'],
        ['two days after an occurrence', '2026-12-12', '2026-12-10'],
    ])(
        'finds the last one strictly before a day %s',
        (_label, day, expected) => {
            expect(lastOccurrenceBefore(EVERY_THREE_DAYS, day)).toBe(expected);
        },
    );

    it('finds the last day of a finished series as its last one', () => {
        expect(lastOccurrenceBefore(UNTIL_WEDNESDAY, '2026-12-20')).toBe(
            '2026-12-09',
        );
    });

    it('gives way on the day the next one would fall, even past the last day (R18)', () => {
        const once = { ...EVERY_THREE_DAYS, endsOn: '2026-12-07' };
        expect(followingDayOf(once, '2026-12-07')).toBe('2026-12-10');
    });

    it('lists no occurrence when asked for none', () => {
        expect(nextOccurrences(EVERY_THREE_DAYS, '2026-12-07', 0)).toEqual([]);
    });
});
