'use client';

import { cn } from '@cocooning/design-system';
import { Check, Clock, type LucideIcon, Repeat } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { CALENDAR_TASKS_NAMESPACE } from '../../data/calendar-tasks-i18n-namespace';
import type { AgendaTaskItem } from '../../view-models/agenda-task.view-model';

type Meta = {
    readonly icon: LucideIcon;
    readonly text: string;
    readonly isLate: boolean;
};

function MetaLine({ icon: Icon, text, isLate }: Meta) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1 text-sm',
                isLate ? 'font-bold text-primary' : 'text-muted-foreground',
            )}
        >
            <Icon
                aria-hidden
                className="size-3.5 shrink-0"
            />
            {text}
        </span>
    );
}

// Next to the pill: « Fait par toi à 8:12 » (R17), « Prévue hier » in the accent (R18), else « Tous les 2 jours · 20:00 ».
export function CalendarTaskMeta({ item }: { readonly item: AgendaTaskItem }) {
    const { t } = useTranslation(CALENDAR_TASKS_NAMESPACE);
    if (item.completion !== null) {
        const { doneBy, doneAt } = item.completion;
        return (
            <MetaLine
                icon={Check}
                text={t(`row.doneBy.${doneBy}`, { time: doneAt })}
                isLate={false}
            />
        );
    }
    if (item.late !== null) {
        const text = item.late.isYesterday
            ? t('row.lateYesterday')
            : t('row.lateOn', { day: item.late.weekday });
        return (
            <MetaLine
                icon={Clock}
                text={text}
                isLate
            />
        );
    }
    const repeat =
        item.intervalDays === 1
            ? t('row.everyDay')
            : t('row.everyNDays', { count: item.intervalDays });
    return (
        <MetaLine
            icon={Repeat}
            text={
                item.reminderAt === null
                    ? repeat
                    : t('row.withReminder', { repeat, time: item.reminderAt })
            }
            isLate={false}
        />
    );
}
