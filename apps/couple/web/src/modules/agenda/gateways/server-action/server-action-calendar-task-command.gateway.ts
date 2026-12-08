import type { CheckCalendarTaskCommand } from '@cocooning/couple-client-business-logic/agenda';
import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import type { Result } from '@cocooning/shared-kernel/utils';
import { runServerAction } from '@/shared/application/server-action/run-server-action';
import { CalendarTaskCommandGateway } from '../ports/calendar-task-command.gateway';

type CommandResult = Promise<Result<null, ApiError>>;

export type CalendarTaskCommandActions = {
    readonly checkCalendarTask: (
        calendarTaskId: string,
        scheduledOn: string,
        doneOn: string,
    ) => CommandResult;
    readonly uncheckCalendarTask: (
        calendarTaskId: string,
        scheduledOn: string,
    ) => CommandResult;
};

const UNREACHABLE: ApiError = {
    code: ApiErrorCodeEnum.NETWORK_ERROR,
    message: 'Agenda task server action unreachable',
    backendCode: null,
};

// Each action validates what it receives again (core-frontend.md rule 14).
export class ServerActionCalendarTaskCommandGateway extends CalendarTaskCommandGateway {
    constructor(private readonly actions: CalendarTaskCommandActions) {
        super();
    }

    override checkCalendarTask({
        calendarTaskId,
        scheduledOn,
        doneOn,
    }: CheckCalendarTaskCommand): CommandResult {
        return runServerAction(
            () =>
                this.actions.checkCalendarTask(
                    calendarTaskId,
                    scheduledOn,
                    doneOn,
                ),
            UNREACHABLE,
        );
    }

    override uncheckCalendarTask(
        calendarTaskId: string,
        scheduledOn: string,
    ): CommandResult {
        return runServerAction(
            () => this.actions.uncheckCalendarTask(calendarTaskId, scheduledOn),
            UNREACHABLE,
        );
    }
}
