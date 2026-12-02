import { useCallback, useEffect, useRef } from 'react';
import type { LongPressHandlers } from '../view-models/long-press.view-model';

// Decision 0062: half a second held still opens the actions; a finger that moves more than 10 px scrolls instead.
export const LONG_PRESS_MS = 500;
export const LONG_PRESS_MOVE_TOLERANCE_PX = 10;
const PRIMARY_BUTTON = 0;

type Point = { readonly x: number; readonly y: number };

// One finger at a time: a single timer serves every element bound to it. The click that ends a long press is swallowed,
// so that the card does not open; the menu of the phone (context menu, link preview) never shows.
export function useLongPress(
    onLongPress: (key: string) => void,
): (key: string) => LongPressHandlers {
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const startRef = useRef<Point | null>(null);
    const hasFiredRef = useRef(false);
    const cancel = useCallback(() => {
        if (timerRef.current !== null) clearTimeout(timerRef.current);
        timerRef.current = null;
        startRef.current = null;
    }, []);
    useEffect(() => cancel, [cancel]);
    return useCallback(
        (key: string): LongPressHandlers => ({
            onPointerDown: (event) => {
                if (event.button !== PRIMARY_BUTTON) return;
                cancel();
                hasFiredRef.current = false;
                startRef.current = { x: event.clientX, y: event.clientY };
                timerRef.current = setTimeout(() => {
                    timerRef.current = null;
                    hasFiredRef.current = true;
                    onLongPress(key);
                }, LONG_PRESS_MS);
            },
            onPointerMove: (event) => {
                if (startRef.current === null) return;
                const moved = Math.hypot(
                    event.clientX - startRef.current.x,
                    event.clientY - startRef.current.y,
                );
                if (moved > LONG_PRESS_MOVE_TOLERANCE_PX) cancel();
            },
            onPointerUp: cancel,
            onPointerCancel: cancel,
            onPointerLeave: cancel,
            onClickCapture: (event) => {
                if (!hasFiredRef.current) return;
                hasFiredRef.current = false;
                event.preventDefault();
                event.stopPropagation();
            },
            onContextMenu: (event) => event.preventDefault(),
        }),
        [cancel, onLongPress],
    );
}
