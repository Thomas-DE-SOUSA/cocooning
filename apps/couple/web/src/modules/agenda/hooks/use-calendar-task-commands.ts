import type { CheckCalendarTaskCommand } from '@cocooning/couple-client-business-logic/agenda';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { Result } from '@cocooning/shared-kernel/utils';
import { useCallback, useState, useTransition } from 'react';
import type { CalendarTaskCommandGateway } from '../gateways/ports/calendar-task-command.gateway';
import {
    type CalendarTaskCommand,
    CalendarTaskCommandEnum,
} from '../view-models/calendar-task-command.view-model';

type Options = {
    readonly gateway: CalendarTaskCommandGateway;
    readonly onDone: (command: CalendarTaskCommand) => void;
    readonly onFailed: (command: CalendarTaskCommand, error: ApiError) => void;
};

type Send = () => Promise<Result<null, ApiError>>;

// One command at a time: every box and button waits while isBusy, only the pending one spins.
export function useCalendarTaskCommands({
    gateway,
    onDone,
    onFailed,
}: Options) {
    const [isPending, startTransition] = useTransition();
    const [lastCommand, setLastCommand] = useState<CalendarTaskCommand | null>(
        null,
    );
    const run = useCallback(
        (command: CalendarTaskCommand, send: Send) => {
            setLastCommand(command);
            startTransition(async () => {
                const result = await send();
                if (result.success) {
                    onDone(command);
                    return;
                }
                onFailed(command, result.error);
            });
        },
        [onDone, onFailed],
    );
    return {
        checkCalendarTask: (command: CheckCalendarTaskCommand) =>
            run(CalendarTaskCommandEnum.CHECK_CALENDAR_TASK, () =>
                gateway.checkCalendarTask(command),
            ),
        uncheckCalendarTask: (calendarTaskId: string, scheduledOn: string) =>
            run(CalendarTaskCommandEnum.UNCHECK_CALENDAR_TASK, () =>
                gateway.uncheckCalendarTask(calendarTaskId, scheduledOn),
            ),
        pending: isPending ? lastCommand : null,
        isBusy: isPending,
    };
}
