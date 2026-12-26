import { useEffect, useRef, useState } from 'react';
import type { MonthStep } from '../view-models/month-swipe.view-model';

export const MONTH_SLIDE_MS = 260;

// Where the grid sits (decision 0084): following the finger, settling back, or sliding to the month next door, then
// telling it has arrived there, with the day to choose when it slid for a tapped day or for today.
export function useMonthSlide(
    onArrive: (step: MonthStep, day: string | null) => void,
) {
    const arrivalRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const [offset, setOffset] = useState(0);
    const [isDragging, setIsDragging] = useState(false);
    const [step, setStep] = useState<MonthStep>(0);
    useEffect(
        () => () => {
            if (arrivalRef.current !== null) clearTimeout(arrivalRef.current);
        },
        [],
    );
    return {
        offset,
        step,
        isDragging,
        follow: (dx: number) => {
            setIsDragging(true);
            setOffset(dx);
        },
        slide: (to: MonthStep, day: string | null) => {
            setOffset(0);
            setIsDragging(false);
            if (to === 0) return;
            setStep(to);
            arrivalRef.current = setTimeout(
                () => onArrive(to, day),
                MONTH_SLIDE_MS,
            );
        },
    };
}
