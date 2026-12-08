import type {
    CalendarTaskForm,
    CheckCalendarTaskCommand,
} from '@cocooning/couple-client-business-logic/agenda';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import { ok, type Result } from '@cocooning/shared-kernel/utils';
import { CalendarTaskCommandGateway } from '../ports/calendar-task-command.gateway';
import type { CalendarTaskCommandCall } from './calendar-task-command-call';

type Outcome = Result<null, ApiError>;

export class FakeCalendarTaskCommandGateway extends CalendarTaskCommandGateway {
    private readonly outcomes = new Map<
        CalendarTaskCommandCall['operation'],
        Outcome
    >();
    private readonly recordedCalls: CalendarTaskCommandCall[] = [];
    private held: Promise<void> | null = null;

    get calls(): readonly CalendarTaskCommandCall[] {
        return [...this.recordedCalls];
    }

    // Every operation answers ok(null) unless a scenario gives it another outcome.
    givenOutcome(
        operation: CalendarTaskCommandCall['operation'],
        outcome: Outcome,
    ): void {
        this.outcomes.set(operation, outcome);
    }

    // The next answers wait until the returned release is called: the spec sees the command still running.
    holdAnswers(): () => void {
        let release: () => void = () => {};
        this.held = new Promise((resolve) => {
            release = resolve;
        });
        return release;
    }

    override createCalendarTask(form: CalendarTaskForm): Promise<Outcome> {
        return this.answer({ operation: 'createCalendarTask', form });
    }

    override editCalendarTask(
        calendarTaskId: string,
        form: CalendarTaskForm,
        isOwner: boolean,
    ): Promise<Outcome> {
        return this.answer({
            operation: 'editCalendarTask',
            calendarTaskId,
            form,
            isOwner,
        });
    }

    override deleteCalendarTask(calendarTaskId: string): Promise<Outcome> {
        return this.answer({ operation: 'deleteCalendarTask', calendarTaskId });
    }

    override checkCalendarTask(
        command: CheckCalendarTaskCommand,
    ): Promise<Outcome> {
        return this.answer({ operation: 'checkCalendarTask', command });
    }

    override uncheckCalendarTask(
        calendarTaskId: string,
        scheduledOn: string,
    ): Promise<Outcome> {
        return this.answer({
            operation: 'uncheckCalendarTask',
            calendarTaskId,
            scheduledOn,
        });
    }

    private async answer(call: CalendarTaskCommandCall): Promise<Outcome> {
        this.recordedCalls.push(call);
        await this.held;
        return this.outcomes.get(call.operation) ?? ok(null);
    }
}
