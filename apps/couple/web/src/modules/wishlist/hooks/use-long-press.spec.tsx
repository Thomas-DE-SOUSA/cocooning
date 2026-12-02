import '@/testing/pointer-event-stub';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { LONG_PRESS_MS, useLongPress } from './use-long-press';

function Card({ events }: { readonly events: string[] }) {
    const bind = useLongPress((key) => events.push(`long:${key}`));
    return (
        <button
            type="button"
            onClick={() => events.push('click')}
            {...bind('wish-1')}
        >
            Pull
        </button>
    );
}

function renderCard() {
    const events: string[] = [];
    render(<Card events={events} />);
    return { events, card: screen.getByRole('button', { name: 'Pull' }) };
}

const press = (card: HTMLElement, x = 10, y = 10) =>
    fireEvent.pointerDown(card, { button: 0, clientX: x, clientY: y });

describe('Feature: a long press on a card (decision 0062)', () => {
    beforeEach(() => jest.useFakeTimers());
    afterEach(() => jest.useRealTimers());

    it('opens the actions after half a second held still, and the card does not open', () => {
        const { events, card } = renderCard();

        press(card);
        act(() => jest.advanceTimersByTime(LONG_PRESS_MS));
        fireEvent.pointerUp(card);
        fireEvent.click(card);

        expect(events).toEqual(['long:wish-1']);
    });

    it('lets a short tap open the card', () => {
        const { events, card } = renderCard();

        press(card);
        act(() => jest.advanceTimersByTime(LONG_PRESS_MS - 100));
        fireEvent.pointerUp(card);
        fireEvent.click(card);
        act(() => jest.advanceTimersByTime(LONG_PRESS_MS));

        expect(events).toEqual(['click']);
    });

    it('gives up when the finger moves to scroll', () => {
        const { events, card } = renderCard();

        press(card);
        fireEvent.pointerMove(card, { clientX: 10, clientY: 30 });
        act(() => jest.advanceTimersByTime(LONG_PRESS_MS));

        expect(events).toEqual([]);
    });

    it('keeps a finger that trembles a little', () => {
        const { events, card } = renderCard();

        press(card);
        fireEvent.pointerMove(card, { clientX: 14, clientY: 15 });
        act(() => jest.advanceTimersByTime(LONG_PRESS_MS));

        expect(events).toEqual(['long:wish-1']);
    });

    it('never shows the menu of the phone', () => {
        const { card } = renderCard();

        expect(fireEvent.contextMenu(card)).toBe(false);
    });
});
