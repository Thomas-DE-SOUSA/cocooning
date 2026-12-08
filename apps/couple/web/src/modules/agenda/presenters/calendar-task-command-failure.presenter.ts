import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import { AgendaExceptionCodeEnum } from '@cocooning/couple-contract/agenda';
import {
    type CalendarEventCommandFailureFollowUp,
    CalendarEventCommandFailureFollowUpEnum,
} from '../view-models/calendar-event-command.view-model';

const STALE_AGENDA_CODES: readonly ApiError['code'][] = [
    ApiErrorCodeEnum.NOT_FOUND,
    ApiErrorCodeEnum.FORBIDDEN,
    ApiErrorCodeEnum.CONFLICT,
];

// R18: the other phone caught the occurrence up first, or the task moved since the page was read.
const STALE_OCCURRENCE_CODES: readonly (string | null)[] = [
    AgendaExceptionCodeEnum.CALENDAR_TASK_OCCURRENCE_INVALID,
    AgendaExceptionCodeEnum.CALENDAR_TASK_OCCURRENCE_PASSED,
    AgendaExceptionCodeEnum.CALENDAR_TASK_NOT_DUE,
];

// Decision 0036: a refused session goes back to sign-in; a task changed by the other partner is read again.
export function resolveCalendarTaskCommandFailureFollowUp(
    error: ApiError,
): CalendarEventCommandFailureFollowUp {
    if (error.code === ApiErrorCodeEnum.UNAUTHORIZED) {
        return CalendarEventCommandFailureFollowUpEnum.SIGN_IN;
    }
    if (
        STALE_AGENDA_CODES.includes(error.code) ||
        STALE_OCCURRENCE_CODES.includes(error.backendCode)
    ) {
        return CalendarEventCommandFailureFollowUpEnum.REFRESH;
    }
    return CalendarEventCommandFailureFollowUpEnum.NONE;
}
