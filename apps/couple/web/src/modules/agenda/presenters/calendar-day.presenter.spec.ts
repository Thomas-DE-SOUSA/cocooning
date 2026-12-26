import {
    addDays,
    addMonths,
    monthsBetween,
    monthsOfYear,
    presentToday,
    weekdayIndexOf,
} from './calendar-day.presenter';
import { presentArrivalDay } from './month-grid.presenter';

describe('Feature: the days of the agenda, written YYYY-MM-DD (decision 0047)', () => {
    it('takes today in Paris, even when it is still yesterday in UTC', () => {
        expect(presentToday(new Date('2026-11-24T23:30:00.000Z'))).toBe(
            '2026-11-25',
        );
    });

    it('counts across the end of a month, of a year and a change of hour', () => {
        expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
        expect(addDays('2027-03-28', 1)).toBe('2027-03-29');
        expect(addDays('2026-11-01', -6)).toBe('2026-10-26');
    });

    it('numbers the weekdays from Monday', () => {
        expect(weekdayIndexOf('2026-11-23')).toBe(0);
        expect(weekdayIndexOf('2026-11-29')).toBe(6);
    });

    it('moves from month to month across the years', () => {
        expect(addMonths('2026-12', 1)).toBe('2027-01');
        expect(addMonths('2027-01', -1)).toBe('2026-12');
    });

    it('counts the months from one to another, across the years', () => {
        expect(monthsBetween('2026-11', '2026-12')).toBe(1);
        expect(monthsBetween('2026-12', '2027-01')).toBe(1);
        expect(monthsBetween('2027-12', '2026-12')).toBe(-12);
    });

    it('lists the twelve months of a year', () => {
        const months = monthsOfYear(2027);
        expect([months[0], months[11], months.length]).toEqual([
            '2027-01',
            '2027-12',
            12,
        ]);
    });

    it('arrives on today in its month, on the 1st in another (decision 0084)', () => {
        expect(presentArrivalDay('2026-12', '2026-12-26')).toBe('2026-12-26');
        expect(presentArrivalDay('2027-01', '2026-12-26')).toBe('2027-01-01');
    });
});
