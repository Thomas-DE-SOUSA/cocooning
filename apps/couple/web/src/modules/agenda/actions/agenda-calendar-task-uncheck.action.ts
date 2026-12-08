'use server';

import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { Result } from '@cocooning/shared-kernel/utils';
import { agendaModule } from '../services/agenda-module.factory';
import { uncheckCalendarTask } from '../services/calendar-task-checks.service';

export async function agendaCalendarTaskUncheckAction(
    calendarTaskId: string,
    scheduledOn: string,
): Promise<Result<null, ApiError>> {
    return uncheckCalendarTask(
        calendarTaskId,
        scheduledOn,
        agendaModule().uncheckCalendarTask,
    );
}
