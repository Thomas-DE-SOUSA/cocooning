'use server';

import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { Result } from '@cocooning/shared-kernel/utils';
import { agendaModule } from '../services/agenda-module.factory';
import { actOnCalendarTask } from '../services/calendar-task-commands.service';

export async function agendaCalendarTaskDeleteAction(
    calendarTaskId: string,
): Promise<Result<null, ApiError>> {
    const { deleteCalendarTask } = agendaModule();
    return actOnCalendarTask(calendarTaskId, (id) =>
        deleteCalendarTask.execute(id),
    );
}
