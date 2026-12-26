import type { MouseEvent, PointerEvent } from 'react';

// -1 for the month before, 1 for the month after, 0 to stay (decision 0084).
export type MonthStep = -1 | 0 | 1;

export type MonthReach = {
    readonly hasPrevious: boolean;
    readonly hasNext: boolean;
};

// What the grid listens to so that a finger drags it from month to month.
export type MonthSwipeHandlers = {
    readonly onPointerDown: (event: PointerEvent<HTMLElement>) => void;
    readonly onPointerMove: (event: PointerEvent<HTMLElement>) => void;
    readonly onPointerUp: (event: PointerEvent<HTMLElement>) => void;
    readonly onPointerCancel: () => void;
    readonly onClickCapture: (event: MouseEvent<HTMLElement>) => void;
};
