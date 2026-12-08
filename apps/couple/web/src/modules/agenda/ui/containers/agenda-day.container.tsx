'use client';

import type { CalendarTaskResponse } from '@cocooning/couple-contract/agenda';
import {
    calendarEventCommandGateway,
    calendarTaskCommandGateway,
} from '../../gateways';
import { useCalendarEventQuickDeletion } from '../../hooks/use-calendar-event-quick-deletion';
import { useCalendarTaskChecks } from '../../hooks/use-calendar-task-checks';
import type {
    AgendaDayItem,
    AgendaDayViewModel,
} from '../../view-models/agenda-screen.view-model';
import { AgendaDayView } from '../views/agenda-day.view';
import { CalendarTaskCatchUpDrawerContainer } from './calendar-task-catch-up-drawer.container';

type Props = {
    readonly day: AgendaDayViewModel;
    readonly tasks: readonly CalendarTaskResponse[];
    readonly today: string;
    readonly onOpenEvent: (item: AgendaDayItem) => void;
};

// The chosen day: its events, swiped away (decision 0049), and « À faire », checked from here (R17, R18).
export function AgendaDayContainer({ day, tasks, today, onOpenEvent }: Props) {
    const deletion = useCalendarEventQuickDeletion(calendarEventCommandGateway);
    const checks = useCalendarTaskChecks({
        gateway: calendarTaskCommandGateway,
        tasks,
        today,
    });
    return (
        <>
            <AgendaDayView
                day={day}
                removedEventId={deletion.removedEventId}
                isDeletionBusy={deletion.isBusy}
                onOpenEvent={onOpenEvent}
                onDeleteEvent={(item) =>
                    deletion.deleteCalendarEvent(item.calendarEventId)
                }
                isTaskBusy={checks.isBusy}
                onToggleTask={checks.toggle}
            />
            <CalendarTaskCatchUpDrawerContainer
                catchUp={checks.catchUp}
                isOpen={checks.isCatchUpOpen}
                pendingAnswer={checks.pendingAnswer}
                isBusy={checks.isBusy}
                onAnswer={checks.answer}
                onClose={checks.closeCatchUp}
            />
        </>
    );
}
