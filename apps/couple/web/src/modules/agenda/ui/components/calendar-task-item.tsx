'use client';

import { Card, cn } from '@cocooning/design-system';
import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { LongPressHandlers } from '@/shared/application/long-press/long-press-handlers';
import { CALENDAR_TASKS_NAMESPACE } from '../../data/calendar-tasks-i18n-namespace';
import type { AgendaTaskItem } from '../../view-models/agenda-task.view-model';
import { AudiencePill } from './audience-pill';
import { CalendarTaskMeta } from './calendar-task-meta';

type Props = {
    readonly item: AgendaTaskItem;
    readonly isBusy: boolean;
    readonly onToggle: () => void;
    readonly onOpen: () => void;
    readonly pressHandlers: LongPressHandlers;
};

// A round box of 28 px in a touch target of 44 px checks the task (R17); the text, a button stretched over it, opens the
// task sheet (R19); held down, the whole card asks to delete it (decision 0062). A checked task is struck through and faded.
export function CalendarTaskItem({
    item,
    isBusy,
    onToggle,
    onOpen,
    pressHandlers,
}: Props) {
    const { t } = useTranslation(CALENDAR_TASKS_NAMESPACE);
    const isDone = item.completion !== null;
    return (
        <li>
            <Card
                className="flex touch-manipulation items-center gap-2 py-3 pr-4 pl-2 select-none [-webkit-touch-callout:none]"
                {...pressHandlers}
            >
                <button
                    type="button"
                    role="checkbox"
                    aria-checked={isDone}
                    aria-label={t('row.check', { title: item.title })}
                    disabled={isBusy || !item.isCheckable}
                    onClick={onToggle}
                    className={cn(
                        'flex size-11 shrink-0 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-ring',
                        item.isCheckable ? null : 'opacity-50',
                    )}
                >
                    <span
                        aria-hidden="true"
                        className={cn(
                            'flex size-7 items-center justify-center rounded-full',
                            isDone
                                ? 'bg-primary text-primary-foreground'
                                : 'border-2 border-input',
                        )}
                    >
                        {isDone ? (
                            <Check
                                className="size-4"
                                strokeWidth={3}
                            />
                        ) : null}
                    </span>
                </button>
                <div className="relative flex min-w-0 flex-1 flex-col gap-1">
                    <p
                        className={cn(
                            'text-base font-semibold break-words',
                            isDone ? 'line-through opacity-75' : null,
                        )}
                    >
                        <button
                            type="button"
                            onClick={onOpen}
                            className="text-left after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-ring"
                        >
                            {item.title}
                        </button>
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5">
                        <AudiencePill pill={item.pill} />
                        <CalendarTaskMeta item={item} />
                    </div>
                </div>
            </Card>
        </li>
    );
}
