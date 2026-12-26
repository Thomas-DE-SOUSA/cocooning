import { A_CALENDAR_TASK } from '@cocooning/couple-client-business-logic/testing';
import { anEvent, LABELS } from './__tests__/calendar-events';
import {
    type AgendaMonthInput,
    presentAgendaMonth,
    presentAgendaMonths,
} from './agenda-month.presenter';

const INPUT: AgendaMonthInput = {
    events: [
        anEvent({
            title: 'Week-end à Lille',
            startsOn: '2026-12-19',
            endsOn: '2026-12-20',
        }),
    ],
    tasks: [A_CALENDAR_TASK],
    labels: LABELS,
    today: '2026-12-26',
};

const YEARS = { firstYear: 2015, lastYear: 2036 };

describe('Feature: a month of the grid (decision 0084)', () => {
    it('runs in weeks from Monday to Sunday, the days of the months around it pale', () => {
        const december = presentAgendaMonth('2026-12', INPUT);

        expect(december).toMatchObject({ name: 'Décembre', year: 2026 });
        expect(december.weeks).toHaveLength(5);
        expect(december.weeks[0]?.days[0]).toMatchObject({
            day: '2026-11-30',
            dayOfMonth: 30,
            isInMonth: false,
        });
        expect(december.weeks[3]?.days[5]).toMatchObject({
            day: '2026-12-26',
            label: 'Samedi 26 décembre',
            isToday: true,
        });
    });

    it('lays the events of each week and R16, rings the days where a task falls', () => {
        const december = presentAgendaMonth('2026-12', INPUT);

        expect(december.weeks[2]?.events).toMatchObject([
            { title: 'Week-end à Lille', column: 5, span: 2 },
        ]);
        expect(december.weeks[2]?.days[6]?.eventCount).toBe(1);
        expect(
            december.weeks[1]?.days
                .filter(({ hasTask }) => hasTask)
                .map(({ day }) => day),
        ).toEqual(['2026-12-07', '2026-12-10', '2026-12-13']);
    });

    it('gives the two months a swipe reaches', () => {
        const months = presentAgendaMonths('2026-12', YEARS, INPUT);

        expect(months.previous?.month).toBe('2026-11');
        expect(months.current.month).toBe('2026-12');
        expect(months.next?.weeks[0]?.days[0]?.day).toBe('2026-12-28');
    });

    it('stops at the first and last years of the agenda', () => {
        expect(
            presentAgendaMonths('2015-01', YEARS, INPUT).previous,
        ).toBeNull();
        expect(presentAgendaMonths('2036-12', YEARS, INPUT).next).toBeNull();
    });
});
