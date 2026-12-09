'use client';

import type { CalendarTaskResponse } from '@cocooning/couple-contract/agenda';
import {
    calendarEventCommandGateway,
    calendarTaskCommandGateway,
} from '../../gateways';
import { useCalendarEventQuickDeletion } from '../../hooks/use-calendar-event-quick-deletion';
import { useCalendarTaskChecks } from '../../hooks/use-calendar-task-checks';
import { useCalendarTaskDeletion } from '../../hooks/use-calendar-task-deletion';
import type {
    AgendaDayItem,
    AgendaDayViewModel,
} from '../../view-models/agenda-screen.view-model';
import { AgendaDayView } from '../views/agenda-day.view';
import { CalendarTaskCatchUpDrawerContainer } from './calendar-task-catch-up-drawer.container';
import { CalendarTaskDeletionDrawerContainer } from './calendar-task-deletion-drawer.container';

type Props = {
    readonly day: AgendaDayViewModel;
    readonly tasks: readonly CalendarTaskResponse[];
    readonly today: string;
    readonly onOpenEvent: (item: AgendaDayItem) => void;
    readonly onOpenTask: (calendarTaskId: string) => void;
};

// The chosen day: its events, swiped away (decision 0049), and « À faire », checked from here (R17, R18) and deleted by
// a long press (R19); a touch on an event or a task opens it in the sheet.
export function AgendaDayContainer({
    day,
    tasks,
    today,
    onOpenEvent,
    onOpenTask,
}: Props) {
    const deletion = useCalendarEventQuickDeletion(calendarEventCommandGateway);
    const checks = useCalendarTaskChecks({
        gateway: calendarTaskCommandGateway,
        tasks,
        today,
    });
    const taskDeletion = useCalendarTaskDeletion({
        gateway: calendarTaskCommandGateway,
        items: day.tasks.items,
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
                onOpenTask={(item) => onOpenTask(item.calendarTaskId)}
                pressHandlersOf={taskDeletion.pressHandlersOf}
            />
            <CalendarTaskCatchUpDrawerContainer
                catchUp={checks.catchUp}
                isOpen={checks.isCatchUpOpen}
                pendingAnswer={checks.pendingAnswer}
                isBusy={checks.isBusy}
                onAnswer={checks.answer}
                onClose={checks.closeCatchUp}
            />
            <CalendarTaskDeletionDrawerContainer
                task={taskDeletion.task}
                isOpen={taskDeletion.isOpen}
                isPending={taskDeletion.isPending}
                isBusy={taskDeletion.isBusy}
                onConfirm={taskDeletion.confirm}
                onClose={taskDeletion.close}
            />
        </>
    );
}
