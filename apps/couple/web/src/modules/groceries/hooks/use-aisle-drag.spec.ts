import { act, renderHook } from '@testing-library/react';
import type {
    KeyboardEvent as ReactKeyboardEvent,
    PointerEvent as ReactPointerEvent,
} from 'react';
import { useAisleDrag } from './use-aisle-drag';

const AISLES = ['fresh', 'hygiene', 'drinks'];
const ROW_HEIGHT = 50;

// A row of 50 px at its place in the list: jsdom lays nothing out.
const aRow = (index: number) =>
    ({
        getBoundingClientRect: () => ({
            top: index * ROW_HEIGHT,
            height: ROW_HEIGHT,
        }),
    }) as HTMLElement;

const pointer = (clientY: number) =>
    ({
        clientY,
        pointerId: 1,
        currentTarget: { setPointerCapture: () => {} },
    }) as unknown as ReactPointerEvent<HTMLElement>;

const key = (name: string) =>
    ({
        key: name,
        preventDefault: () => {},
    }) as unknown as ReactKeyboardEvent<HTMLElement>;

function renderDrag() {
    const drops: string[] = [];
    const view = renderHook(() =>
        useAisleDrag({
            aisleIds: AISLES,
            onDrop: (aisleId, toIndex) => drops.push(`${aisleId} ${toIndex}`),
        }),
    );
    AISLES.forEach((aisleId, index) =>
        view.result.current.rowRef(aisleId)(aRow(index)),
    );
    return { ...view, drops };
}

describe('Feature: putting the aisles in the order of the shop (R8)', () => {
    it('follows the finger while dragging, then drops the aisle where it was let go', () => {
        const { result, drops } = renderDrag();

        act(() =>
            result.current.handleProps('fresh', 0).onPointerDown(pointer(25)),
        );
        act(() =>
            result.current.handleProps('fresh', 0).onPointerMove(pointer(140)),
        );
        expect(result.current.order).toEqual(['hygiene', 'drinks', 'fresh']);
        expect(result.current.draggedAisleId).toBe('fresh');
        act(() => result.current.handleProps('fresh', 0).onPointerUp());

        expect(drops).toEqual(['fresh 2']);
        expect(result.current.order).toEqual(AISLES);
    });

    it('drops nothing when the aisle comes back to its place, or the drag is cancelled', () => {
        const { result, drops } = renderDrag();

        act(() =>
            result.current.handleProps('hygiene', 1).onPointerDown(pointer(75)),
        );
        act(() => result.current.handleProps('hygiene', 1).onPointerUp());
        act(() =>
            result.current.handleProps('drinks', 2).onPointerDown(pointer(125)),
        );
        act(() =>
            result.current.handleProps('drinks', 2).onPointerMove(pointer(0)),
        );
        act(() => result.current.handleProps('drinks', 2).onPointerCancel());

        expect(drops).toEqual([]);
        expect(result.current.draggedAisleId).toBeNull();
    });

    it('moves an aisle by one place with the arrow keys', () => {
        const { result, drops } = renderDrag();

        act(() =>
            result.current.handleProps('hygiene', 1).onKeyDown(key('ArrowUp')),
        );
        act(() =>
            result.current
                .handleProps('hygiene', 1)
                .onKeyDown(key('ArrowDown')),
        );
        act(() =>
            result.current.handleProps('hygiene', 1).onKeyDown(key('Enter')),
        );

        expect(drops).toEqual(['hygiene 0', 'hygiene 2']);
    });
});
