import { AgendaExceptionCodeEnum } from '@cocooning/couple-contract/agenda';
import type { CalendarEventAudience } from '@cocooning/couple-shared-kernel/enums';
import { AgendaException } from '../exceptions/agenda.exception';
import { CalendarTaskRecurrence } from './calendar-task-recurrence.vo';
import { CalendarTaskTitle } from './calendar-task-title.vo';
import { isClockTime } from './clock-time';

// What a partner types in the task form, before validation.
export type CalendarTaskDetailsInput = {
    readonly title: string;
    readonly audience: CalendarEventAudience;
    readonly intervalDays: number;
    readonly anchorOn: string;
    readonly endsOn: string | null;
    readonly reminderAt: string | null;
};

export type CalendarTaskDetails = {
    readonly title: CalendarTaskTitle;
    readonly audience: CalendarEventAudience;
    readonly recurrence: CalendarTaskRecurrence;
    readonly reminderAt: string | null;
};

// R21: an hour of the Paris wall clock, HH:MM, or no reminder.
const toReminderAt = (raw: string | null): string | null => {
    if (raw === null || isClockTime(raw)) return raw;
    throw new AgendaException({
        code: AgendaExceptionCodeEnum.CALENDAR_TASK_REMINDER_INVALID,
        message: 'Invalid calendar task reminder',
    });
};

// R15, R19: the same checks at creation and at each edit; the aggregate checks the audience against the visibility (R20).
export const createCalendarTaskDetails = (
    input: CalendarTaskDetailsInput,
): CalendarTaskDetails => ({
    title: CalendarTaskTitle.create(input.title),
    audience: input.audience,
    recurrence: CalendarTaskRecurrence.create({
        intervalDays: input.intervalDays,
        anchorOn: input.anchorOn,
        endsOn: input.endsOn,
    }),
    reminderAt: toReminderAt(input.reminderAt),
});
