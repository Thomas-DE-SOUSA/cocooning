import type { CalendarEventResponse } from '@cocooning/couple-contract/agenda';
import type { AgendaWeekEvent } from '../view-models/agenda-month.view-model';
import { monthOf, weekdayIndexOf } from './calendar-day.presenter';
import { compareCalendarEvents } from './calendar-event-order.presenter';
import type { CalendarLabelIndex } from './calendar-labels.presenter';
import { presentEventLabel } from './event-tint.presenter';
import { CalendarEventVisibilityEnum } from '@cocooning/couple-shared-kernel/enums';

const DAYS_PER_WEEK = 7;

type Bar = {
    readonly event: CalendarEventResponse;
    readonly column: number;
    readonly last: number;
};

const lastDayOf = (event: CalendarEventResponse): string =>
    event.endsOn ?? event.startsOn;

// The first day first, the longest next, then the order of a day: all-day, start hour, title.
const compareBars = (left: Bar, right: Bar): number =>
    left.column - right.column ||
    right.last - right.column - (left.last - left.column) ||
    compareCalendarEvents(left.event, right.event);

function barOf(event: CalendarEventResponse, days: readonly string[]): Bar {
    const [monday, sunday] = [days[0]!, days[DAYS_PER_WEEK - 1]!];
    const first = event.startsOn < monday ? monday : event.startsOn;
    const last = lastDayOf(event) > sunday ? sunday : lastDayOf(event);
    return { event, column: weekdayIndexOf(first), last: weekdayIndexOf(last) };
}

// The lowest lane free on every day of the bar.
function laneOf(bar: Bar, lanes: boolean[][]): number {
    const isFree = (lane: boolean[]) =>
        lane.slice(bar.column, bar.last + 1).every((taken) => !taken);
    const index = lanes.findIndex(isFree);
    const lane =
        index === -1 ? lanes.push(Array(DAYS_PER_WEEK).fill(false)) - 1 : index;
    lanes[lane]!.fill(true, bar.column, bar.last + 1);
    return lane;
}

// The events of a week (Monday to Sunday), each one bar on the first lane free over its days (decision 0084).
export function presentWeekEvents(
    events: readonly CalendarEventResponse[],
    days: readonly string[],
    labels: CalendarLabelIndex,
    month: string,
): AgendaWeekEvent[] {
    const [monday, sunday] = [days[0]!, days[DAYS_PER_WEEK - 1]!];
    const lanes: boolean[][] = [];
    return events
        .filter(
            (event) => event.startsOn <= sunday && lastDayOf(event) >= monday,
        )
        .map((event) => barOf(event, days))
        .sort(compareBars)
        .map((bar) => ({
            calendarEventId: bar.event.calendarEventId,
            title: bar.event.title,
            tint: presentEventLabel(bar.event.labelId, labels).tint,
            isPrivate:
                bar.event.visibility === CalendarEventVisibilityEnum.PRIVATE,
            column: bar.column,
            span: bar.last - bar.column + 1,
            lane: laneOf(bar, lanes),
            opensBefore: bar.event.startsOn < monday,
            runsAfter: lastDayOf(bar.event) > sunday,
            isInMonth:
                monthOf(days[bar.column]!) === month ||
                monthOf(days[bar.last]!) === month,
        }));
}
