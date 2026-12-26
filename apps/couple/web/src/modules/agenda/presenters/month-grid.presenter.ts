import type { CalendarEventQueryRequest } from '@cocooning/couple-contract/agenda';
import type { AgendaQuery } from '../view-models/agenda-query.view-model';
import {
    addDays,
    addMonths,
    firstDayOf,
    monthOf,
    weekdayIndexOf,
} from './calendar-day.presenter';

const SUNDAY_INDEX = 6;

// The visible grid of a month: from the Monday on or before the 1st to the Sunday on or after its last day (42 days at most).
export function presentMonthGridRange(
    month: string,
): CalendarEventQueryRequest {
    const first = firstDayOf(month);
    const last = addDays(firstDayOf(addMonths(month, 1)), -1);
    return {
        from: addDays(first, -weekdayIndexOf(first)),
        to: addDays(last, SUNDAY_INDEX - weekdayIndexOf(last)),
    };
}

// The grid shown and what the grids of the two months around it add, without overlap: each reading stays under
// CALENDAR_EVENT_RANGE_MAX_DAYS (decision 0084).
export type AgendaRanges = {
    readonly previous: CalendarEventQueryRequest;
    readonly current: CalendarEventQueryRequest;
    readonly next: CalendarEventQueryRequest;
    readonly day: CalendarEventQueryRequest | null;
};

// The day chosen at load may lie outside the three months read: it is then read on its own.
export function presentAgendaRanges(query: AgendaQuery): AgendaRanges {
    const current = presentMonthGridRange(query.month);
    const previous = {
        from: presentMonthGridRange(addMonths(query.month, -1)).from,
        to: addDays(current.from, -1),
    };
    const next = {
        from: addDays(current.to, 1),
        to: presentMonthGridRange(addMonths(query.month, 1)).to,
    };
    const isRead = previous.from <= query.day && query.day <= next.to;
    return {
        previous,
        current,
        next,
        day: isRead ? null : { from: query.day, to: query.day },
    };
}

export const listAgendaRanges = (
    ranges: AgendaRanges,
): CalendarEventQueryRequest[] => [
    ranges.previous,
    ranges.current,
    ranges.next,
    ...(ranges.day === null ? [] : [ranges.day]),
];

// The days of a range, both included, in calendar order.
export function presentRangeDays(range: CalendarEventQueryRequest): string[] {
    const days: string[] = [];
    for (let day = range.from; day <= range.to; day = addDays(day, 1)) {
        days.push(day);
    }
    return days;
}

// The day chosen on arriving on a month: today in its month, otherwise the 1st (decision 0084).
export const presentArrivalDay = (month: string, today: string): string =>
    monthOf(today) === month ? today : firstDayOf(month);
