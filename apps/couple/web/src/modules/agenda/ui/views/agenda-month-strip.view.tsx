import { cn } from '@cocooning/design-system';
import type { Ref } from 'react';
import type { AgendaMonths } from '../../view-models/agenda-month.view-model';
import type {
    MonthStep,
    MonthSwipeHandlers,
} from '../../view-models/month-swipe.view-model';
import { AgendaMonthPanel } from '../components/agenda-month-panel';
import { AgendaWeekdayRow } from '../components/agenda-weekday-row';

type Props = {
    readonly months: AgendaMonths;
    readonly selectedDay: string;
    readonly gridRef: Ref<HTMLDivElement>;
    readonly gridHeight: number | null;
    readonly offset: number;
    readonly step: MonthStep;
    readonly isDragging: boolean;
    readonly isNavigating: boolean;
    readonly handlers: MonthSwipeHandlers;
    readonly onPickDay: (day: string) => void;
};

const PANEL_SHARE = 100 / 3;

// The month before, the month shown and the month after, side by side (decision 0084): the strip follows the finger,
// slides to a neighbour already filled, and pales while a month further away is read.
export function AgendaMonthStripView({
    months,
    selectedDay,
    gridRef,
    gridHeight,
    offset,
    step,
    isDragging,
    isNavigating,
    handlers,
    onPickDay,
}: Props) {
    const panels = [
        { key: 'previous', month: months.previous, isShown: false },
        { key: 'current', month: months.current, isShown: true },
        { key: 'next', month: months.next, isShown: false },
    ];
    return (
        <div className="flex min-h-0 flex-1 flex-col">
            <AgendaWeekdayRow />
            <div
                ref={gridRef}
                data-slot="month-grid"
                className="relative min-h-0 flex-1 touch-pan-y overflow-hidden select-none"
                {...handlers}
            >
                <div
                    className={cn(
                        'flex h-full w-[300%]',
                        !isDragging &&
                            'transition-transform duration-[260ms] ease-out',
                        isNavigating && step === 0 && 'opacity-60',
                    )}
                    style={{
                        transform: `translateX(calc(${-(1 + step) * PANEL_SHARE}% + ${offset}px))`,
                    }}
                >
                    {panels.map((panel) => (
                        <AgendaMonthPanel
                            key={panel.key}
                            month={panel.month}
                            isShown={panel.isShown}
                            gridHeight={gridHeight}
                            selectedDay={selectedDay}
                            onPickDay={onPickDay}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}
