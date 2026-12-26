import { type PointerEvent, useRef } from 'react';
import {
    resolveMonthDrag,
    resolveMonthDragOffset,
    resolveMonthRelease,
} from '../presenters/month-swipe.presenter';
import type {
    MonthReach,
    MonthStep,
    MonthSwipeHandlers,
} from '../view-models/month-swipe.view-model';
import { useMonthSlide } from './use-month-slide';

type Gesture = {
    readonly pointerId: number;
    readonly startX: number;
    readonly startY: number;
    readonly isHorizontal: boolean | null;
};

type Options = MonthReach & {
    readonly isLocked: boolean;
    readonly onArrive: (step: MonthStep, day: string | null) => void;
};

// Decision 0084: the grid follows a horizontal finger and, released far enough, slides to the month before or after.
// A vertical move is left to the page, and the tap that ends a drag is swallowed.
export function useMonthSwipe({ isLocked, onArrive, ...reach }: Options) {
    const gestureRef = useRef<Gesture | null>(null);
    const hasDraggedRef = useRef(false);
    const grid = useMonthSlide(onArrive);
    const isIdle = !isLocked && grid.step === 0;

    const track = (event: PointerEvent<HTMLElement>, drag: Gesture) => {
        const dx = event.clientX - drag.startX;
        const isHorizontal =
            drag.isHorizontal ??
            resolveMonthDrag(dx, event.clientY - drag.startY);
        if (isHorizontal === null) return;
        gestureRef.current = isHorizontal ? { ...drag, isHorizontal } : null;
        if (!isHorizontal) return;
        if (drag.isHorizontal === null) {
            event.currentTarget.setPointerCapture(event.pointerId);
            hasDraggedRef.current = true;
        }
        grid.follow(resolveMonthDragOffset(dx, reach));
    };

    const handlers: MonthSwipeHandlers = {
        onPointerDown: (event) => {
            hasDraggedRef.current = false;
            if (!isIdle || !event.isPrimary) return;
            const { pointerId, clientX, clientY } = event;
            gestureRef.current = {
                pointerId,
                startX: clientX,
                startY: clientY,
                isHorizontal: null,
            };
        },
        onPointerMove: (event) => {
            const drag = gestureRef.current;
            if (drag?.pointerId === event.pointerId) track(event, drag);
        },
        onPointerUp: (event) => {
            const drag = gestureRef.current;
            gestureRef.current = null;
            if (drag?.isHorizontal !== true) return;
            const dx = event.clientX - drag.startX;
            grid.slide(resolveMonthRelease(dx, reach), null);
        },
        onPointerCancel: () => {
            gestureRef.current = null;
            grid.slide(0, null);
        },
        onClickCapture: (event) => {
            if (!hasDraggedRef.current) return;
            hasDraggedRef.current = false;
            event.stopPropagation();
            event.preventDefault();
        },
    };

    return {
        ...grid,
        handlers,
        slide: (to: MonthStep, day: string | null) => {
            if (isIdle) grid.slide(to, day);
        },
    };
}
