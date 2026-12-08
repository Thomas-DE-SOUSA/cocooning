import type { CalendarTaskCommand } from '../view-models/calendar-task-command.view-model';

// Keys of the tasks namespace: the short confirmation of each command (a check needs none: the box says it), and the
// title of its failure toast.
export const CALENDAR_TASK_DONE_KEYS: Readonly<
    Record<CalendarTaskCommand, string | null>
> = {
    CREATE_CALENDAR_TASK: 'toast.created',
    SAVE_CALENDAR_TASK: 'toast.saved',
    DELETE_CALENDAR_TASK: 'toast.deleted',
    CHECK_CALENDAR_TASK: null,
    UNCHECK_CALENDAR_TASK: null,
};

export const CALENDAR_TASK_FAILURE_KEYS: Readonly<
    Record<CalendarTaskCommand, string>
> = {
    CREATE_CALENDAR_TASK: 'toast.createFailed',
    SAVE_CALENDAR_TASK: 'toast.saveFailed',
    DELETE_CALENDAR_TASK: 'toast.deleteFailed',
    CHECK_CALENDAR_TASK: 'toast.checkFailed',
    UNCHECK_CALENDAR_TASK: 'toast.uncheckFailed',
};
