'use client';

import { useTranslation } from 'react-i18next';
import type { LongPressHandlers } from '@/shared/application/long-press/long-press-handlers';
import { AGENDA_NAMESPACE } from '../../data/agenda-i18n-namespaces';
import type {
    AgendaDayItem,
    AgendaDayViewModel,
} from '../../view-models/agenda-screen.view-model';
import type { AgendaTaskItem } from '../../view-models/agenda-task.view-model';
import { CalendarEventItem } from '../components/calendar-event-item';
import { AgendaDayTasksView } from './agenda-day-tasks.view';

type Props = {
    readonly day: AgendaDayViewModel;
    readonly removedEventId: string | null;
    readonly isDeletionBusy: boolean;
    readonly onOpenEvent: (item: AgendaDayItem) => void;
    readonly onDeleteEvent: (item: AgendaDayItem) => void;
    readonly isTaskBusy: boolean;
    readonly onToggleTask: (item: AgendaTaskItem) => void;
    readonly onOpenTask: (item: AgendaTaskItem) => void;
    readonly pressHandlersOf: (item: AgendaTaskItem) => LongPressHandlers;
};

// The events of the chosen day, in its sheet (decision 0084), then its tasks (R16).
export function AgendaDayView({
    day,
    removedEventId,
    isDeletionBusy,
    onOpenEvent,
    onDeleteEvent,
    ...tasks
}: Props) {
    const { t } = useTranslation(AGENDA_NAMESPACE);
    return (
        <section className="flex flex-col gap-3">
            {day.items.length === 0 && day.tasks.totalCount === 0 ? (
                <p className="text-sm text-muted-foreground">
                    {t('day.empty')}
                </p>
            ) : null}
            {day.items.length === 0 ? null : (
                <ul className="flex flex-col gap-3">
                    {day.items.map((item) => (
                        <CalendarEventItem
                            key={item.calendarEventId}
                            item={item}
                            isRemoved={item.calendarEventId === removedEventId}
                            isBusy={isDeletionBusy}
                            onOpen={() => onOpenEvent(item)}
                            onDelete={() => onDeleteEvent(item)}
                        />
                    ))}
                </ul>
            )}
            <AgendaDayTasksView
                tasks={day.tasks}
                isBusy={tasks.isTaskBusy}
                onToggleTask={tasks.onToggleTask}
                onOpenTask={tasks.onOpenTask}
                pressHandlersOf={tasks.pressHandlersOf}
            />
        </section>
    );
}
