import '@/testing/pointer-event-stub';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { MONTH_SLIDE_MS } from './use-month-slide';
import { useMonthSwipe } from './use-month-swipe';

type Options = {
    readonly hasPrevious?: boolean;
    readonly isLocked?: boolean;
};

function Grid({
    log,
    hasPrevious = true,
    isLocked = false,
}: Options & {
    readonly log: string[];
}) {
    const swipe = useMonthSwipe({
        isLocked,
        hasPrevious,
        hasNext: true,
        onArrive: (step, day) => log.push(`arrive:${step}:${day}`),
    });
    return (
        <div
            data-testid="grid"
            data-offset={swipe.offset}
            data-step={swipe.step}
            {...swipe.handlers}
        >
            <button
                type="button"
                onClick={() => log.push('tap')}
            >
                19
            </button>
            <button
                type="button"
                onClick={() => swipe.slide(1, '2027-01-02')}
            >
                2 janvier
            </button>
        </div>
    );
}

function renderGrid(options: Options = {}) {
    const log: string[] = [];
    render(
        <Grid
            log={log}
            {...options}
        />,
    );
    const grid = screen.getByTestId('grid');
    grid.setPointerCapture = () => undefined;
    return { log, day: screen.getByRole('button', { name: '19' }), grid };
}

function drag(target: HTMLElement, dx: number, dy = 0) {
    fireEvent.pointerDown(target, { clientX: 200, clientY: 300 });
    fireEvent.pointerMove(target, { clientX: 200 + dx / 2, clientY: 300 + dy });
    fireEvent.pointerMove(target, { clientX: 200 + dx, clientY: 300 + dy });
}

describe('Feature: the month changed by a swipe of the grid (decision 0084)', () => {
    beforeEach(() => jest.useFakeTimers());
    afterEach(() => jest.useRealTimers());

    it('follows the finger, then slides to the month after and arrives there', () => {
        const { log, day, grid } = renderGrid();

        drag(day, -120);
        expect(grid.dataset['offset']).toBe('-120');
        fireEvent.pointerUp(day, { clientX: 80, clientY: 300 });
        fireEvent.click(day);
        expect(grid.dataset['step']).toBe('1');
        act(() => jest.advanceTimersByTime(MONTH_SLIDE_MS));

        expect(log).toEqual(['arrive:1:null']);
    });

    it('settles back after a short swipe, and a plain tap still chooses the day', () => {
        const { log, day, grid } = renderGrid();

        drag(day, 30);
        fireEvent.pointerUp(day, { clientX: 230, clientY: 300 });
        act(() => jest.advanceTimersByTime(MONTH_SLIDE_MS));
        fireEvent.pointerDown(day, { clientX: 200, clientY: 300 });
        fireEvent.pointerUp(day, { clientX: 200, clientY: 300 });
        fireEvent.click(day);

        expect(grid.dataset['offset']).toBe('0');
        expect(log).toEqual(['tap']);
    });

    it('leaves a vertical move to the page', () => {
        const { log, day, grid } = renderGrid();

        drag(day, 8, 60);

        expect(grid.dataset['offset']).toBe('0');
        expect(log).toEqual([]);
    });

    it('resists before the first month of the agenda', () => {
        const { log, day, grid } = renderGrid({ hasPrevious: false });

        drag(day, 100);
        expect(grid.dataset['offset']).toBe('30');
        fireEvent.pointerUp(day, { clientX: 300, clientY: 300 });
        act(() => jest.advanceTimersByTime(MONTH_SLIDE_MS));

        expect(log).toEqual([]);
    });

    it('slides for a day of the month next door, then arrives on that day', () => {
        const { log } = renderGrid();

        fireEvent.click(screen.getByRole('button', { name: '2 janvier' }));
        act(() => jest.advanceTimersByTime(MONTH_SLIDE_MS));

        expect(log).toEqual(['arrive:1:2027-01-02']);
    });

    it('stays still while a month is read', () => {
        const { log, day } = renderGrid({ isLocked: true });

        drag(day, -120);
        fireEvent.pointerUp(day, { clientX: 80, clientY: 300 });
        act(() => jest.advanceTimersByTime(MONTH_SLIDE_MS));

        expect(log).toEqual([]);
    });
});
