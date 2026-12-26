import type {
    MonthReach,
    MonthStep,
} from '../view-models/month-swipe.view-model';

const DRAG_THRESHOLD = 10;
const COMMIT_DISTANCE = 56;
const EDGE_RESISTANCE = 0.3;

// null while the finger has barely moved; then a horizontal move drags the grid, a vertical one is left to the page.
export const resolveMonthDrag = (dx: number, dy: number): boolean | null => {
    if (Math.max(Math.abs(dx), Math.abs(dy)) < DRAG_THRESHOLD) return null;
    return Math.abs(dx) > Math.abs(dy);
};

// A finger moving left goes to the month after.
const stepOf = (dx: number): MonthStep => (dx < 0 ? 1 : -1);

const canReach = (step: MonthStep, reach: MonthReach): boolean =>
    step === 1 ? reach.hasNext : reach.hasPrevious;

// The grid follows the finger, and resists past the first or the last month of the agenda.
export const resolveMonthDragOffset = (
    dx: number,
    reach: MonthReach,
): number => (canReach(stepOf(dx), reach) ? dx : dx * EDGE_RESISTANCE);

// Far enough towards a month that exists, the grid goes there on release; otherwise it settles back.
export function resolveMonthRelease(dx: number, reach: MonthReach): MonthStep {
    if (Math.abs(dx) < COMMIT_DISTANCE) return 0;
    const step = stepOf(dx);
    return canReach(step, reach) ? step : 0;
}
