import { AgendaExceptionCodeEnum } from '@cocooning/couple-contract/agenda';
import { AuthenticationExceptionCodeEnum } from '@cocooning/couple-contract/authentication';
import type { Namespace } from '@/i18n/resources';

// « À faire », the task sheet and « faite quand ? » (decision 0075).
export const CALENDAR_TASKS_NAMESPACE = 'agenda/tasks' satisfies Namespace;

// Decision 0037: the contract codes the task rows and sheets can receive, each with its apiErrors key.
export const CALENDAR_TASKS_SCREEN_ERROR_CODES = [
    AgendaExceptionCodeEnum.CALENDAR_TASK_NOT_FOUND,
    AgendaExceptionCodeEnum.CALENDAR_TASK_RESERVED_TO_OWNER,
    AgendaExceptionCodeEnum.CALENDAR_TASK_TITLE_INVALID,
    AgendaExceptionCodeEnum.CALENDAR_TASK_INTERVAL_INVALID,
    AgendaExceptionCodeEnum.CALENDAR_TASK_DAYS_INVALID,
    AgendaExceptionCodeEnum.CALENDAR_TASK_REMINDER_INVALID,
    AgendaExceptionCodeEnum.CALENDAR_TASK_AUDIENCE_INVALID,
    AgendaExceptionCodeEnum.CALENDAR_TASK_OCCURRENCE_INVALID,
    AgendaExceptionCodeEnum.CALENDAR_TASK_NOT_DUE,
    AgendaExceptionCodeEnum.CALENDAR_TASK_OCCURRENCE_PASSED,
    AgendaExceptionCodeEnum.CALENDAR_TASK_DONE_DAY_INVALID,
    AgendaExceptionCodeEnum.CALENDAR_TASK_VERSION_CONFLICT,
    AgendaExceptionCodeEnum.CALENDAR_TASK_DATA_CORRUPTED,
    AgendaExceptionCodeEnum.CALENDAR_EVENT_COUPLE_NOT_PAIRED,
    AuthenticationExceptionCodeEnum.AUTHENTICATION_SESSION_MISSING,
    AuthenticationExceptionCodeEnum.AUTHENTICATION_SESSION_INVALID,
] as const;
