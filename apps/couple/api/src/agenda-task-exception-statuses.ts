import { HttpStatus } from '@nestjs/common';
import { AgendaExceptionCodeEnum as Codes } from '@cocooning/couple-contract/agenda';
import type { ExceptionStatusTable } from '@cocooning/server-infrastructure/nest';

// The tasks of the agenda (decision 0076), spread into EXCEPTION_STATUSES; CALENDAR_TASK_DATA_CORRUPTED is left out
// and answers 500 (decision 0020).
export const AGENDA_TASK_EXCEPTION_STATUSES: ExceptionStatusTable = {
    [Codes.CALENDAR_TASK_NOT_FOUND]: HttpStatus.NOT_FOUND,
    [Codes.CALENDAR_TASK_RESERVED_TO_OWNER]: HttpStatus.FORBIDDEN,
    [Codes.CALENDAR_TASK_TITLE_INVALID]: HttpStatus.UNPROCESSABLE_ENTITY,
    [Codes.CALENDAR_TASK_INTERVAL_INVALID]: HttpStatus.UNPROCESSABLE_ENTITY,
    [Codes.CALENDAR_TASK_DAYS_INVALID]: HttpStatus.UNPROCESSABLE_ENTITY,
    [Codes.CALENDAR_TASK_REMINDER_INVALID]: HttpStatus.UNPROCESSABLE_ENTITY,
    [Codes.CALENDAR_TASK_AUDIENCE_INVALID]: HttpStatus.UNPROCESSABLE_ENTITY,
    [Codes.CALENDAR_TASK_OCCURRENCE_INVALID]: HttpStatus.UNPROCESSABLE_ENTITY,
    [Codes.CALENDAR_TASK_NOT_DUE]: HttpStatus.UNPROCESSABLE_ENTITY,
    [Codes.CALENDAR_TASK_OCCURRENCE_PASSED]: HttpStatus.UNPROCESSABLE_ENTITY,
    [Codes.CALENDAR_TASK_DONE_DAY_INVALID]: HttpStatus.UNPROCESSABLE_ENTITY,
    [Codes.CALENDAR_TASK_VERSION_CONFLICT]: HttpStatus.CONFLICT,
};
