import { addDays, daysBetween, isCalendarDay } from './calendar-day';

describe('Feature: counting days of the calendar', () => {
    it.each([
        ['2026-12-07', 3, '2026-12-10'],
        ['2026-12-30', 3, '2027-01-02'],
        ['2027-03-27', 2, '2027-03-29'],
        ['2026-12-01', -1, '2026-11-30'],
    ])('adds to %s %i days: %s', (day, count, expected) => {
        expect(addDays(day, count)).toBe(expected);
    });

    it.each([
        ['2026-12-07', '2026-12-10', 3],
        ['2027-03-27', '2027-03-29', 2],
        ['2026-12-10', '2026-12-07', -3],
    ])('counts from %s to %s %i days', (from, to, expected) => {
        expect(daysBetween(from, to)).toBe(expected);
    });
});

describe('Feature: a day of the calendar', () => {
    describe('Scenario: a real day written YYYY-MM-DD', () => {
        it.each([['2020-02-29'], ['2026-12-31']])('accepts %s', (value) => {
            expect(isCalendarDay(value)).toBe(true);
        });
    });

    describe('Scenario: anything else', () => {
        it.each([
            ['another format', '10/01/2020'],
            ['a month that does not exist', '2020-13-01'],
            ['a day that does not exist', '2021-02-29'],
            ['a day out of every month', '2021-01-32'],
            ['an instant', '2021-01-10T00:00:00.000Z'],
        ])('refuses %s', (_label, value) => {
            expect(isCalendarDay(value)).toBe(false);
        });
    });
});
