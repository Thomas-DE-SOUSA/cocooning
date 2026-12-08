import {
    type AgendaExceptionCode,
    AgendaExceptionCodeEnum,
} from '@cocooning/couple-contract/agenda';
import { AgendaException } from '../exceptions/agenda.exception';
import type { CalendarTaskRecurrenceProps } from '../value-objects/calendar-task-recurrence.vo';
import { followingDayOf, isOccurrence } from './calendar-task-occurrences';

export type CalendarTaskCheck = {
    readonly scheduledOn: string;
    readonly doneOn: string;
};

const refuse = (code: AgendaExceptionCode, message: string): never => {
    throw new AgendaException({ code, message });
};

export class CalendarTaskCompletionValidator {
    // R15, R17, R18: a day the task falls, already come, not yet replaced by the next one, done that day or today.
    static ensureCheckable(
        recurrence: CalendarTaskRecurrenceProps,
        { scheduledOn, doneOn }: CalendarTaskCheck,
        today: string,
    ): void {
        if (!isOccurrence(recurrence, scheduledOn)) {
            refuse(
                AgendaExceptionCodeEnum.CALENDAR_TASK_OCCURRENCE_INVALID,
                'Not a day the calendar task falls',
            );
        }
        if (scheduledOn > today) {
            refuse(
                AgendaExceptionCodeEnum.CALENDAR_TASK_NOT_DUE,
                'The calendar task is not due yet',
            );
        }
        if (followingDayOf(recurrence, scheduledOn) <= today) {
            refuse(
                AgendaExceptionCodeEnum.CALENDAR_TASK_OCCURRENCE_PASSED,
                'A later occurrence of the calendar task has come',
            );
        }
        if (doneOn !== scheduledOn && doneOn !== today) {
            refuse(
                AgendaExceptionCodeEnum.CALENDAR_TASK_DONE_DAY_INVALID,
                'A calendar task is done the day it falls or today',
            );
        }
    }
}
