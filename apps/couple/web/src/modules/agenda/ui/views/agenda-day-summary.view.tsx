'use client';

import { Button } from '@cocooning/design-system';
import { ChevronUp, Plus } from 'lucide-react';
import type { AgendaDayViewModel } from '../../view-models/agenda-screen.view-model';
import { AgendaDaySummaryLine } from '../components/agenda-day-summary-line';

type Props = {
    readonly day: AgendaDayViewModel;
    readonly addLabel: string;
    readonly onOpen: () => void;
    readonly onAdd: () => void;
};

// The chosen day at the bottom of the grid, above the tab bar (decision 0084): « Samedi 19 décembre », then
// « Aujourd'hui · 3 événements · 1 chose à faire »; a tap opens its sheet, « + » adds an event on that day.
export function AgendaDaySummaryView({ day, addLabel, onOpen, onAdd }: Props) {
    return (
        <div className="flex h-16 shrink-0 items-center gap-2 rounded-t-[22px] border-t border-border bg-card pr-3 pl-5 shadow-[0_-6px_18px_-12px_rgb(0_0_0/0.35)]">
            <button
                type="button"
                data-slot="day-summary"
                onClick={onOpen}
                className="flex min-h-14 min-w-0 flex-1 items-center gap-2 text-left outline-none"
            >
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="truncate font-display text-[17px] font-semibold">
                        {day.label}
                    </span>
                    <span className="truncate text-[13px] text-muted-foreground">
                        <AgendaDaySummaryLine day={day} />
                    </span>
                </span>
                <ChevronUp
                    aria-hidden="true"
                    className="size-5 shrink-0 text-muted-foreground"
                />
            </button>
            <Button
                aria-label={addLabel}
                onClick={onAdd}
                className="size-11 shrink-0 rounded-[14px] px-0"
            >
                <Plus
                    aria-hidden="true"
                    className="size-[22px]"
                />
            </Button>
        </div>
    );
}
