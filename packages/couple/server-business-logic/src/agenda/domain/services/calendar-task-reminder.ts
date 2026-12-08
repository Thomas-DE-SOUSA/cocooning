import {
    CALENDAR_TASK_REMINDER_USER_ID,
    CalendarTaskReminderDueEvent,
} from '../events/calendar-task-reminder-due.event';
import { calendarTaskEventParamsOf } from '../events/calendar-task-event-params';
import { hasCompletionOn } from '../models/calendar-task-completions';
import type { CalendarTaskCompletion } from '../models/calendar-task-completion.entity';
import type { CalendarTaskProps } from '../models/calendar-task.aggregate.type';
import { parisDayOf } from '../value-objects/calendar-day';
import type { CalendarTaskRecurrenceProps } from '../value-objects/calendar-task-recurrence.vo';
import { parisClockTimeOf } from '../value-objects/clock-time';
import { isOccurrence } from './calendar-task-occurrences';

export type CalendarTaskReminderState = {
    readonly recurrence: CalendarTaskRecurrenceProps;
    readonly reminderAt: string | null;
    readonly lastRemindedOn: string | null;
    readonly completions: ReadonlyArray<CalendarTaskCompletion>;
};

// An instant read on the Paris wall clock, day and hour (decision 0047).
export type ParisMoment = {
    readonly day: string;
    readonly time: string;
};

export const parisMomentOf = (instant: Date): ParisMoment => ({
    day: parisDayOf(instant),
    time: parisClockTimeOf(instant),
});

// R21: at its hour or later the same day, once a day, on a day the task falls and only while not checked.
// A past occurrence is never reminded: a tick after a restart still sends today's reminder, never yesterday's.
export const isReminderDue = (
    {
        recurrence,
        reminderAt,
        lastRemindedOn,
        completions,
    }: CalendarTaskReminderState,
    { day, time }: ParisMoment,
): boolean =>
    reminderAt !== null &&
    reminderAt <= time &&
    lastRemindedOn !== day &&
    isOccurrence(recurrence, day) &&
    !hasCompletionOn(completions, day);

// R21: what the relay needs to ring whoever does the task, and the title the reminder shows (decision 0075).
export const reminderDueEventOf = (
    props: CalendarTaskProps,
    now: Date,
): CalendarTaskReminderDueEvent =>
    new CalendarTaskReminderDueEvent(
        calendarTaskEventParamsOf(props, CALENDAR_TASK_REMINDER_USER_ID, now, {
            ownerId: props.ownerId,
            audience: props.details.audience,
            visibility: props.visibility,
            title: props.details.title.value,
        }),
    );
