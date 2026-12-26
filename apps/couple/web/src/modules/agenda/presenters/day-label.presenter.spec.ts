import {
    presentLongDay,
    presentShortDay,
    presentWeekday,
    presentMonthName,
    presentWeekdayAndDate,
    presentWeekdays,
    presentWeekdayAndDay,
} from './day-label.presenter';

describe('Feature: the days written for the couple', () => {
    it('names the chosen day in full, capitalised, without the current year', () => {
        expect(presentLongDay('2026-11-24', '2026-11-24')).toBe(
            'Mardi 24 novembre',
        );
    });

    it('adds the year to a day of another year', () => {
        expect(presentLongDay('2027-01-01', '2026-11-24')).toBe(
            'Vendredi 1 janvier 2027',
        );
    });

    it('writes the end of a stay short, with its year when it changes', () => {
        expect(presentShortDay('2026-11-29', '2026-11-27')).toBe('29 novembre');
        expect(presentShortDay('2027-01-02', '2026-12-30')).toBe(
            '2 janvier 2027',
        );
    });

    it('names a day of a task by its weekday, with its number, then its month', () => {
        expect(presentWeekday('2026-12-07')).toBe('lundi');
        expect(presentWeekdayAndDay('2026-12-07')).toBe('lundi 7');
        expect(presentWeekdayAndDate('2026-12-14')).toBe('lundi 14 décembre');
    });

    it('names a month of the grid and the days of its week, from Monday', () => {
        expect(presentMonthName('2026-12')).toBe('Décembre');
        expect(presentMonthName('2027-08')).toBe('Août');
        expect(presentWeekdays().map(({ initial }) => initial)).toEqual([
            'L',
            'M',
            'M',
            'J',
            'V',
            'S',
            'D',
        ]);
        expect(presentWeekdays()[6]?.name).toBe('dimanche');
    });
});
