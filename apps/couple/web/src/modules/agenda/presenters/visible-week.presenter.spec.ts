import type { AgendaWeekEvent } from '../view-models/agenda-month.view-model';
import { presentLaneCount, presentVisibleWeek } from './visible-week.presenter';

let nextId = 0;

const aBar = (column: number, lane: number, span = 1): AgendaWeekEvent => ({
    calendarEventId: `bar-${++nextId}`,
    title: `Bar ${nextId}`,
    tint: 'NEUTRAL',
    isPrivate: false,
    column,
    span,
    lane,
    opensBefore: false,
    runsAfter: false,
    isInMonth: true,
});

const SATURDAY = 5;

describe('Feature: what a week of the grid shows on the phone (decision 0084)', () => {
    it('counts the lanes a week holds under the day numbers, one at least', () => {
        expect(presentLaneCount(108)).toBe(4);
        expect(presentLaneCount(93)).toBe(3);
        expect(presentLaneCount(20)).toBe(1);
    });

    it('shows every event when they all fit', () => {
        const bars = [aBar(0, 0), aBar(0, 1), aBar(3, 0, 2)];

        expect(presentVisibleWeek(bars, 3)).toEqual({ events: bars, more: [] });
    });

    it('ends a day of eight events on « +5 » when four lanes fit', () => {
        const saturday = Array.from({ length: 8 }, (_, lane) =>
            aBar(SATURDAY, lane),
        );

        const week = presentVisibleWeek(saturday, 4);

        expect(week.events.map(({ lane }) => lane)).toEqual([0, 1, 2]);
        expect(week.more).toEqual([{ column: SATURDAY, lane: 3, count: 5 }]);
    });

    it('hides a bar on the last lane when one of its days overflows, and counts it under each of its days', () => {
        const bar = aBar(4, 1, 2);
        const deeper = aBar(SATURDAY, 2);

        const week = presentVisibleWeek([aBar(4, 0), bar, deeper], 2);

        expect(week.events).toHaveLength(1);
        expect(week.more).toEqual([
            { column: 4, lane: 1, count: 1 },
            { column: SATURDAY, lane: 1, count: 2 },
        ]);
    });

    it('keeps a bar on the last lane when none of its days overflows', () => {
        const bar = aBar(1, 1, 2);

        expect(presentVisibleWeek([aBar(1, 0), bar], 2).events).toContain(bar);
    });
});
