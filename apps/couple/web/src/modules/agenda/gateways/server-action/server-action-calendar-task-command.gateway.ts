import type {
    CalendarTaskForm,
    CalendarTaskFormInput,
    CheckCalendarTaskCommand,
} from '@cocooning/couple-client-business-logic/agenda';
import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import type { Result } from '@cocooning/shared-kernel/utils';
import { runServerAction } from '@/shared/application/server-action/run-server-action';
import { toCalendarTaskFormFields } from '../../presenters/calendar-task-form.presenter';
import { CalendarTaskCommandGateway } from '../ports/calendar-task-command.gateway';

type CommandResult = Promise<Result<null, ApiError>>;

export type CalendarTaskCommandActions = {
    readonly createCalendarTask: (
        input: CalendarTaskFormInput,
    ) => CommandResult;
    readonly editCalendarTask: (
        calendarTaskId: string,
        input: CalendarTaskFormInput,
        isOwner: boolean,
    ) => CommandResult;
    readonly deleteCalendarTask: (calendarTaskId: string) => CommandResult;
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

// The action receives what the inputs held, which its schema validates again (core-frontend.md rule 14).
export class ServerActionCalendarTaskCommandGateway extends CalendarTaskCommandGateway {
    constructor(private readonly actions: CalendarTaskCommandActions) {
        super();
    }

    override createCalendarTask(form: CalendarTaskForm): CommandResult {
        return runServerAction(
            () =>
                this.actions.createCalendarTask(toCalendarTaskFormFields(form)),
            UNREACHABLE,
        );
    }

    override editCalendarTask(
        calendarTaskId: string,
        form: CalendarTaskForm,
        isOwner: boolean,
    ): CommandResult {
        return runServerAction(
            () =>
                this.actions.editCalendarTask(
                    calendarTaskId,
                    toCalendarTaskFormFields(form),
                    isOwner,
                ),
            UNREACHABLE,
        );
    }

    override deleteCalendarTask(calendarTaskId: string): CommandResult {
        return runServerAction(
            () => this.actions.deleteCalendarTask(calendarTaskId),
            UNREACHABLE,
        );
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
