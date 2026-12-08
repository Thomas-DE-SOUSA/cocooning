import type { CalendarTaskResponse } from '@cocooning/couple-contract/agenda';
import { useCallback, useState } from 'react';
import type { CalendarTaskCommandGateway } from '../gateways/ports/calendar-task-command.gateway';
import {
    presentCalendarTaskCatchUp,
    resolveCalendarTaskToggle,
} from '../presenters/calendar-task-check.presenter';
import type {
    AgendaTaskItem,
    CalendarTaskCatchUpViewModel,
} from '../view-models/agenda-task.view-model';
import { CalendarTaskToggleEnum } from '../view-models/calendar-task-command.view-model';
import { useCalendarTaskCommands } from './use-calendar-task-commands';
import { useCalendarTaskFeedback } from './use-calendar-task-feedback';

type Options = {
    readonly gateway: CalendarTaskCommandGateway;
    readonly tasks: readonly CalendarTaskResponse[];
    readonly today: string;
};

// The boxes of « À faire » (R17) and the sheet « faite quand ? » of an earlier day (R18), kept while it slides down.
export function useCalendarTaskChecks({ gateway, tasks, today }: Options) {
    const [catchUp, setCatchUp] = useState<CalendarTaskCatchUpViewModel | null>(
        null,
    );
    const [isCatchUpOpen, setIsCatchUpOpen] = useState(false);
    const [answeredOn, setAnsweredOn] = useState<string | null>(null);
    const closeCatchUp = useCallback(() => setIsCatchUpOpen(false), []);
    const { onDone, onFailed } = useCalendarTaskFeedback(closeCatchUp);
    const commands = useCalendarTaskCommands({ gateway, onDone, onFailed });
    const askWhen = (item: AgendaTaskItem) => {
        const task = tasks.find(
            ({ calendarTaskId }) => calendarTaskId === item.calendarTaskId,
        );
        if (task === undefined) throw new Error('Calendar task not read');
        setCatchUp(presentCalendarTaskCatchUp(task, item.scheduledOn, today));
        setIsCatchUpOpen(true);
    };
    const toggle = (item: AgendaTaskItem) => {
        const { calendarTaskId, scheduledOn } = item;
        const toggled = resolveCalendarTaskToggle(item, today);
        if (toggled === CalendarTaskToggleEnum.UNCHECK) {
            commands.uncheckCalendarTask(calendarTaskId, scheduledOn);
            return;
        }
        if (toggled === CalendarTaskToggleEnum.ASK_WHEN) {
            askWhen(item);
            return;
        }
        commands.checkCalendarTask({
            calendarTaskId,
            scheduledOn,
            doneOn: today,
        });
    };
    const answer = (doneOn: string) => {
        if (catchUp === null) return;
        const { calendarTaskId, scheduledOn } = catchUp;
        setAnsweredOn(doneOn);
        commands.checkCalendarTask({ calendarTaskId, scheduledOn, doneOn });
    };
    return {
        toggle,
        isBusy: commands.isBusy,
        catchUp,
        isCatchUpOpen,
        closeCatchUp,
        answer,
        pendingAnswer: commands.isBusy ? answeredOn : null,
    };
}
