'use server';

import type { CalendarTaskFormInput } from '@cocooning/couple-client-business-logic/agenda';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { Result } from '@cocooning/shared-kernel/utils';
import { getServerTranslation } from '@/i18n/server';
import { CALENDAR_TASKS_NAMESPACE } from '../data/calendar-tasks-i18n-namespace';
import { agendaModule } from '../services/agenda-module.factory';
import { editCalendarTask } from '../services/calendar-task-commands.service';

export async function agendaCalendarTaskEditAction(
    calendarTaskId: string,
    input: CalendarTaskFormInput,
    isOwner: boolean,
): Promise<Result<null, ApiError>> {
    return editCalendarTask(calendarTaskId, input, isOwner, {
        t: await getServerTranslation(CALENDAR_TASKS_NAMESPACE),
        editCalendarTask: agendaModule().editCalendarTask,
    });
}
