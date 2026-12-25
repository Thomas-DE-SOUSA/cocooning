import {
    listAgendaRanges,
    presentAgendaRanges,
    presentMonthGridRange,
    presentRangeDays,
} from './month-grid.presenter';

describe('Feature: the visible grid of a month', () => {
    it.each([
        [
            'November 2026, from Sunday the 1st',
            '2026-11',
            '2026-10-26',
            '2026-12-06',
        ],
        [
            'February 2027, from Monday the 1st to Sunday the 28th',
            '2027-02',
            '2027-02-01',
            '2027-02-28',
        ],
        [
            'December 2026, ending in the next year',
            '2026-12',
            '2026-11-30',
            '2027-01-03',
        ],
        [
            'January 2027, starting in the previous year',
            '2027-01',
            '2026-12-28',
            '2027-01-31',
        ],
    ])('runs from Monday to Sunday around %s', (_label, month, from, to) => {
        expect(presentMonthGridRange(month)).toEqual({ from, to });
    });

    it('reads the grid shown and what the grids of the months around it add, without overlap', () => {
        expect(
            presentAgendaRanges({ day: '2026-12-02', month: '2026-12' }),
        ).toEqual({
            previous: { from: '2026-10-26', to: '2026-11-29' },
            current: { from: '2026-11-30', to: '2027-01-03' },
            next: { from: '2027-01-04', to: '2027-01-31' },
            day: null,
        });
    });

    it('keeps each reading under the 62 days of the API', () => {
        const ranges = presentAgendaRanges({
            day: '2026-08-01',
            month: '2026-08',
        });

        for (const range of listAgendaRanges(ranges)) {
            expect(presentRangeDays(range).length).toBeLessThanOrEqual(42);
        }
    });

    it('reads the chosen day on its own when it lies outside the three months', () => {
        const ranges = presentAgendaRanges({
            day: '2026-11-24',
            month: '2027-03',
        });

        expect(ranges.day).toEqual({ from: '2026-11-24', to: '2026-11-24' });
        expect(listAgendaRanges(ranges)).toHaveLength(4);
    });

    it('reads a chosen day of a month around the one shown with that month', () => {
        expect(
            presentAgendaRanges({ day: '2027-01-20', month: '2026-12' }).day,
        ).toBeNull();
    });
});
