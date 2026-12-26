import { presentTaskDays } from '@cocooning/couple-client-business-logic/agenda';
import type {
    CalendarEventResponse,
    CalendarTaskResponse,
} from '@cocooning/couple-contract/agenda';
import type {
    AgendaGridDay,
    AgendaMonth,
    AgendaMonths,
} from '../view-models/agenda-month.view-model';
import { addMonths, monthOf, yearOf } from './calendar-day.presenter';
import { isOnDay } from './calendar-event-order.presenter';
import type { CalendarLabelIndex } from './calendar-labels.presenter';
import { presentLongDay, presentMonthName } from './day-label.presenter';
import {
    presentMonthGridRange,
    presentRangeDays,
} from './month-grid.presenter';
import { presentWeekEvents } from './week-events.presenter';

const DAYS_PER_WEEK = 7;

export type AgendaMonthInput = {
    readonly events: readonly CalendarEventResponse[];
    readonly tasks: readonly CalendarTaskResponse[];
    readonly labels: CalendarLabelIndex;
    readonly today: string;
};

// The weeks of a month, Monday to Sunday, each day with its number and its events laid out in bars (decision 0084).
export function presentAgendaMonth(
    month: string,
    { events, tasks, labels, today }: AgendaMonthInput,
): AgendaMonth {
    const grid = presentMonthGridRange(month);
    const taskDays = new Set(presentTaskDays(tasks, grid.from, grid.to));
    const gridDay = (day: string): AgendaGridDay => ({
        day,
        dayOfMonth: Number(day.slice(8, 10)),
        label: presentLongDay(day, today),
        isInMonth: monthOf(day) === month,
        isToday: day === today,
        hasTask: taskDays.has(day),
        eventCount: events.filter((event) => isOnDay(event, day)).length,
    });
    const days = presentRangeDays(grid);
    const weeks = Array.from(
        { length: days.length / DAYS_PER_WEEK },
        (_, week) =>
            days.slice(week * DAYS_PER_WEEK, (week + 1) * DAYS_PER_WEEK),
    ).map((week) => ({
        days: week.map(gridDay),
        events: presentWeekEvents(events, week, labels, month),
    }));
    return { month, name: presentMonthName(month), year: yearOf(month), weeks };
}

export type AgendaYears = {
    readonly firstYear: number;
    readonly lastYear: number;
};

// The month shown and the two a swipe reaches, none beyond the years of the agenda.
export function presentAgendaMonths(
    month: string,
    { firstYear, lastYear }: AgendaYears,
    input: AgendaMonthInput,
): AgendaMonths {
    const around = (offset: number): AgendaMonth | null => {
        const shown = addMonths(month, offset);
        const year = yearOf(shown);
        if (year < firstYear || year > lastYear) return null;
        return presentAgendaMonth(shown, input);
    };
    return {
        previous: around(-1),
        current: presentAgendaMonth(month, input),
        next: around(1),
    };
}
