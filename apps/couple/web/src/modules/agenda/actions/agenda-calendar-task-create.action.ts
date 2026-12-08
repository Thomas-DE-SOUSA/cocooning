'use server';

import type { CalendarTaskFormInput } from '@cocooning/couple-client-business-logic/agenda';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { Result } from '@cocooning/shared-kernel/utils';
import { getServerTranslation } from '@/i18n/server';
import { CALENDAR_TASKS_NAMESPACE } from '../data/calendar-tasks-i18n-namespace';
import { agendaModule } from '../services/agenda-module.factory';
import { createCalendarTask } from '../services/calendar-task-commands.service';

// The page reads the agenda again after router.refresh(): the action only says whether it worked (decision 0036).
export async function agendaCalendarTaskCreateAction(
    input: CalendarTaskFormInput,
): Promise<Result<null, ApiError>> {
    return createCalendarTask(input, {
        t: await getServerTranslation(CALENDAR_TASKS_NAMESPACE),
        createCalendarTask: agendaModule().createCalendarTask,
    });
}
