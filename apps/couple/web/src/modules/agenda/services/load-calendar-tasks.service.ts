import 'server-only';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { CalendarTaskListResponse } from '@cocooning/couple-contract/agenda';
import type { Result } from '@cocooning/shared-kernel/utils';
import { agendaModule } from './agenda-module.factory';

// Read by the agenda page with the session cookie of the request (decision 0036): the tasks the partner sees (R20).
export function loadCalendarTasks(): Promise<
    Result<CalendarTaskListResponse, ApiError>
> {
    return agendaModule().listCalendarTasks.execute();
}
