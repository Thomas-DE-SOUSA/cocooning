import type {
    AgendaVisibleWeek,
    AgendaWeekEvent,
    AgendaWeekMore,
} from '../view-models/agenda-month.view-model';

const COLUMNS = [0, 1, 2, 3, 4, 5, 6];
const DAY_NUMBER_HEIGHT = 28;
const LANE_HEIGHT = 18;
export const DEFAULT_LANE_COUNT = 3;

// The lanes a week of the grid holds under the day numbers, one at least (decision 0084).
export const presentLaneCount = (weekHeight: number): number =>
    Math.max(1, Math.floor((weekHeight - DAY_NUMBER_HEIGHT) / LANE_HEIGHT));

const covers = (event: AgendaWeekEvent, column: number): boolean =>
    event.column <= column && column < event.column + event.span;

// Lanes before the last always show. On the last lane, a bar shows when none of its days hides a deeper event; any
// day with hidden events ends on « +N » there instead.
export function presentVisibleWeek(
    events: readonly AgendaWeekEvent[],
    laneCount: number,
): AgendaVisibleWeek {
    const lastLane = laneCount - 1;
    const overflows = (column: number) =>
        events.some((event) => event.lane > lastLane && covers(event, column));
    const isShown = (event: AgendaWeekEvent) =>
        event.lane < lastLane ||
        (event.lane === lastLane &&
            !COLUMNS.some(
                (column) => covers(event, column) && overflows(column),
            ));
    const hidden = events.filter((event) => !isShown(event));
    const more: AgendaWeekMore[] = COLUMNS.map((column) => ({
        column,
        lane: lastLane,
        count: hidden.filter((event) => covers(event, column)).length,
    })).filter(({ count }) => count > 0);
    return { events: events.filter(isShown), more };
}
