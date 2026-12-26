'use client';

import { cn } from '@cocooning/design-system';
import { useTranslation } from 'react-i18next';
import { AGENDA_NAMESPACE } from '../../data/agenda-i18n-namespaces';
import type { AgendaGridDay } from '../../view-models/agenda-month.view-model';

type Props = {
    readonly day: AgendaGridDay;
    readonly isSelected: boolean;
    readonly onPick: (day: string) => void;
};

const numberClassOf = (day: AgendaGridDay, isSelected: boolean): string => {
    if (day.isToday) return 'bg-primary font-bold text-primary-foreground';
    if (isSelected)
        return 'font-bold text-primary ring-[1.5px] ring-primary ring-inset';
    if (!day.isInMonth) return 'font-medium text-muted-foreground opacity-60';
    return 'font-medium text-foreground';
};

// A day of the month grid (decision 0084): today in a filled circle, the chosen day softly lit and ringed, a small
// ring when a task falls (R16). Its events are drawn over the week, its label tells how many there are.
export function AgendaGridDayCell({ day, isSelected, onPick }: Props) {
    const { t } = useTranslation(AGENDA_NAMESPACE);
    return (
        <button
            type="button"
            data-slot="grid-day"
            aria-label={
                day.eventCount === 0
                    ? t('grid.nothing', { day: day.label })
                    : t('grid.events', {
                          day: day.label,
                          count: day.eventCount,
                      })
            }
            aria-current={day.isToday ? 'date' : false}
            onClick={() => onPick(day.day)}
            className={cn(
                'flex min-w-0 flex-col items-center rounded-[10px] pt-0.5 outline-none focus-visible:ring-2 focus-visible:ring-ring',
                isSelected && 'bg-muted',
            )}
        >
            <span className="flex h-6 items-center justify-center gap-0.5">
                <span
                    className={cn(
                        'inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-[13px]',
                        numberClassOf(day, isSelected),
                    )}
                >
                    {day.dayOfMonth}
                </span>
                {day.hasTask ? (
                    <span
                        data-slot="task-ring"
                        aria-hidden="true"
                        className="size-[5px] shrink-0 rounded-full border border-primary"
                    />
                ) : null}
            </span>
        </button>
    );
}
