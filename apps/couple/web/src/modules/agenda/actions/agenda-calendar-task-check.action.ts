'use server';

import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { Result } from '@cocooning/shared-kernel/utils';
import { agendaModule } from '../services/agenda-module.factory';
import { checkCalendarTask } from '../services/calendar-task-checks.service';

// The page reads the agenda again after router.refresh(): the action only says whether it worked (decision 0036).
export async function agendaCalendarTaskCheckAction(
    calendarTaskId: string,
    scheduledOn: string,
    doneOn: string,
): Promise<Result<null, ApiError>> {
    return checkCalendarTask(
        calendarTaskId,
        scheduledOn,
        doneOn,
        agendaModule().checkCalendarTask,
    );
}
