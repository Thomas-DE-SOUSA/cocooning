'use client';

import { useTranslation } from 'react-i18next';
import type { LongPressHandlers } from '@/shared/application/long-press/long-press-handlers';
import { CALENDAR_TASKS_NAMESPACE } from '../../data/calendar-tasks-i18n-namespace';
import type {
    AgendaDayTasks,
    AgendaTaskItem,
} from '../../view-models/agenda-task.view-model';
import { CalendarTaskItem } from '../components/calendar-task-item';

type Props = {
    readonly tasks: AgendaDayTasks;
    readonly isBusy: boolean;
    readonly onToggleTask: (item: AgendaTaskItem) => void;
    readonly onOpenTask: (item: AgendaTaskItem) => void;
    readonly pressHandlersOf: (item: AgendaTaskItem) => LongPressHandlers;
};

// R16: « À faire » and « 1 sur 2 » under the events of the day, one card per task; nothing on a day without a task.
export function AgendaDayTasksView({
    tasks,
    isBusy,
    onToggleTask,
    onOpenTask,
    pressHandlersOf,
}: Props) {
    const { t } = useTranslation(CALENDAR_TASKS_NAMESPACE);
    if (tasks.totalCount === 0) return null;
    return (
        <section
            aria-labelledby="agenda-day-tasks-title"
            className="flex flex-col gap-3 pt-2"
        >
            <div className="flex items-baseline justify-between gap-3">
                <h3
                    id="agenda-day-tasks-title"
                    className="text-lg font-semibold"
                >
                    {t('section.title')}
                </h3>
                <span className="text-sm text-muted-foreground">
                    {t('section.count', {
                        done: tasks.doneCount,
                        total: tasks.totalCount,
                    })}
                </span>
            </div>
            <ul className="flex flex-col gap-3">
                {tasks.items.map((item) => (
                    <CalendarTaskItem
                        key={`${item.calendarTaskId}/${item.scheduledOn}`}
                        item={item}
                        isBusy={isBusy}
                        onToggle={() => onToggleTask(item)}
                        onOpen={() => onOpenTask(item)}
                        pressHandlers={pressHandlersOf(item)}
                    />
                ))}
            </ul>
        </section>
    );
}
