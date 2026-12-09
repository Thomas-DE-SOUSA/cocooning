import { useCallback, useState } from 'react';
import { useLongPress } from '@/shared/application/long-press/use-long-press';
import type { CalendarTaskCommandGateway } from '../gateways/ports/calendar-task-command.gateway';
import type { AgendaTaskItem } from '../view-models/agenda-task.view-model';
import { CalendarTaskCommandEnum } from '../view-models/calendar-task-command.view-model';
import { useCalendarTaskCommands } from './use-calendar-task-commands';
import { useCalendarTaskFeedback } from './use-calendar-task-feedback';

type Options = {
    readonly gateway: CalendarTaskCommandGateway;
    readonly items: readonly AgendaTaskItem[];
};

// R19: a long press on a task of « À faire » asks to delete it (decision 0062); the task stays while the sheet slides down.
export function useCalendarTaskDeletion({ gateway, items }: Options) {
    const [task, setTask] = useState<AgendaTaskItem | null>(null);
    const [isOpen, setIsOpen] = useState(false);
    const close = useCallback(() => setIsOpen(false), []);
    const { onDone, onFailed } = useCalendarTaskFeedback(close);
    const commands = useCalendarTaskCommands({ gateway, onDone, onFailed });
    const askDeletion = useCallback(
        (calendarTaskId: string) => {
            const pressed = items.find(
                (item) => item.calendarTaskId === calendarTaskId,
            );
            if (pressed === undefined)
                throw new Error('Calendar task not shown');
            setTask(pressed);
            setIsOpen(true);
        },
        [items],
    );
    const bindLongPress = useLongPress(askDeletion);
    const confirm = () => {
        if (task === null) return;
        commands.deleteCalendarTask(task.calendarTaskId);
    };
    return {
        pressHandlersOf: (item: AgendaTaskItem) =>
            bindLongPress(item.calendarTaskId),
        task,
        isOpen,
        close,
        confirm,
        isPending:
            commands.pending === CalendarTaskCommandEnum.DELETE_CALENDAR_TASK,
        isBusy: commands.isBusy,
    };
}
