import type { CalendarTaskForm } from '@cocooning/couple-client-business-logic/agenda';
import { useState } from 'react';
import type { CalendarTaskCommandGateway } from '../gateways/ports/calendar-task-command.gateway';
import type { CalendarTaskSheetTarget } from '../view-models/agenda-sheet.view-model';
import { CalendarEventDrawerModeEnum } from '../view-models/calendar-event-drawer.view-model';
import { useCalendarTaskCommands } from './use-calendar-task-commands';
import { useCalendarTaskFeedback } from './use-calendar-task-feedback';

type Options = {
    readonly gateway: CalendarTaskCommandGateway;
    readonly target: CalendarTaskSheetTarget;
    readonly onClose: () => void;
};

// Composition hook of the task sheet: a creation, an edit of the whole task (R19), a deletion asked once more.
export function useCalendarTaskSheet({ gateway, target, onClose }: Options) {
    const [isDeletionAsked, setIsDeletionAsked] = useState(false);
    const { onDone, onFailed } = useCalendarTaskFeedback(onClose);
    const commands = useCalendarTaskCommands({ gateway, onDone, onFailed });
    const submit = (form: CalendarTaskForm) => {
        if (target.mode === CalendarEventDrawerModeEnum.CREATE) {
            commands.createCalendarTask(form);
            return;
        }
        const { calendarTaskId, isOwner } = target.task;
        commands.saveCalendarTask(calendarTaskId, form, isOwner);
    };
    const deleteCalendarTask = () => {
        if (target.mode !== CalendarEventDrawerModeEnum.EDIT) return;
        commands.deleteCalendarTask(target.task.calendarTaskId);
    };
    return {
        pending: commands.pending,
        isBusy: commands.isBusy,
        submit,
        isDeletionAsked,
        askDeletion: () => setIsDeletionAsked(true),
        keepCalendarTask: () => setIsDeletionAsked(false),
        deleteCalendarTask,
    };
}
