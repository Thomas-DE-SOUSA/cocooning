import {
    resolveMonthDrag,
    resolveMonthDragOffset,
    resolveMonthRelease,
} from './month-swipe.presenter';

const BOTH_WAYS = { hasPrevious: true, hasNext: true };
const FIRST_MONTH = { hasPrevious: false, hasNext: true };

describe('Feature: the month changed by a swipe (decision 0084)', () => {
    it('waits for the finger to move, then drags only a horizontal move', () => {
        expect(resolveMonthDrag(4, 3)).toBeNull();
        expect(resolveMonthDrag(-30, 8)).toBe(true);
        expect(resolveMonthDrag(6, 40)).toBe(false);
    });

    it('goes to the month after on a swipe to the left, before on a swipe to the right', () => {
        expect(resolveMonthRelease(-120, BOTH_WAYS)).toBe(1);
        expect(resolveMonthRelease(120, BOTH_WAYS)).toBe(-1);
    });

    it('settles back after a short swipe', () => {
        expect(resolveMonthRelease(-30, BOTH_WAYS)).toBe(0);
    });

    it('resists and stays on the first month of the agenda', () => {
        expect(resolveMonthDragOffset(100, FIRST_MONTH)).toBe(30);
        expect(resolveMonthDragOffset(-100, FIRST_MONTH)).toBe(-100);
        expect(resolveMonthRelease(200, FIRST_MONTH)).toBe(0);
    });
});
