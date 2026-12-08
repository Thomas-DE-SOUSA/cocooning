import type {
    CalendarTaskListResponse,
    CalendarTaskResponse,
    CreateCalendarTaskRequest,
    EditCalendarTaskRequest,
} from '@cocooning/couple-contract/agenda';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';
import { CalendarTasksGateway } from '../agenda/domain/ports/calendar-tasks.gateway';
import type { ApiError } from '../shared/api-error';
import {
    A_CALENDAR_TASK,
    A_CALENDAR_TASK_LIST,
    A_TASK_OWNER_ID,
} from './calendar-tasks-fixtures';

export type CalendarTasksGatewayCall =
    | { readonly operation: 'list' }
    | {
          readonly operation: 'create';
          readonly request: CreateCalendarTaskRequest;
      }
    | {
          readonly operation: 'edit';
          readonly calendarTaskId: string;
          readonly request: EditCalendarTaskRequest;
      }
    | { readonly operation: 'delete'; readonly calendarTaskId: string }
    | {
          readonly operation: 'check';
          readonly calendarTaskId: string;
          readonly scheduledOn: string;
          readonly doneOn: string;
      }
    | {
          readonly operation: 'uncheck';
          readonly calendarTaskId: string;
          readonly scheduledOn: string;
      };

const CHECKED_AT = '2026-12-07T07:12:00.000Z';

// The list and one task, changed by the request, answer every call, or one refusal does.
export class FakeCalendarTasksGateway extends CalendarTasksGateway {
    readonly calls: CalendarTasksGatewayCall[] = [];
    private refusal: ApiError | null = null;

    givenRefusal(error: ApiError): void {
        this.refusal = error;
    }

    override list(): Promise<Result<CalendarTaskListResponse, ApiError>> {
        return this.respond({ operation: 'list' }, A_CALENDAR_TASK_LIST);
    }

    override create(
        request: CreateCalendarTaskRequest,
    ): Promise<Result<CalendarTaskResponse, ApiError>> {
        return this.respond(
            { operation: 'create', request },
            { ...A_CALENDAR_TASK, ...request },
        );
    }

    override edit(
        calendarTaskId: string,
        request: EditCalendarTaskRequest,
    ): Promise<Result<CalendarTaskResponse, ApiError>> {
        return this.respond(
            { operation: 'edit', calendarTaskId, request },
            { ...A_CALENDAR_TASK, calendarTaskId, ...request },
        );
    }

    override delete(calendarTaskId: string): Promise<Result<null, ApiError>> {
        return this.respond({ operation: 'delete', calendarTaskId }, null);
    }

    override check(
        calendarTaskId: string,
        scheduledOn: string,
        doneOn: string,
    ): Promise<Result<CalendarTaskResponse, ApiError>> {
        const completion = {
            scheduledOn,
            doneOn,
            doneBy: A_TASK_OWNER_ID,
            recordedAt: CHECKED_AT,
        };
        return this.respond(
            { operation: 'check', calendarTaskId, scheduledOn, doneOn },
            { ...A_CALENDAR_TASK, calendarTaskId, completions: [completion] },
        );
    }

    override uncheck(
        calendarTaskId: string,
        scheduledOn: string,
    ): Promise<Result<null, ApiError>> {
        return this.respond(
            { operation: 'uncheck', calendarTaskId, scheduledOn },
            null,
        );
    }

    private respond<T>(
        call: CalendarTasksGatewayCall,
        value: T,
    ): Promise<Result<T, ApiError>> {
        this.calls.push(call);
        return Promise.resolve(
            this.refusal === null ? ok(value) : fail(this.refusal),
        );
    }
}
