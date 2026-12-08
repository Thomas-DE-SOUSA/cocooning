import {
    type CalendarTaskForm,
    type CalendarTaskFormInput,
    ViewerAudienceEnum,
} from '@cocooning/couple-client-business-logic/agenda';
import {
    CALENDAR_TASK_INTERVAL_MAX_DAYS,
    CALENDAR_TASK_INTERVAL_MIN_DAYS,
} from '@cocooning/couple-shared-kernel/limits';

// The hour a reminder starts from when it is switched on (maquette Agenda-taches).
export const DEFAULT_REMINDER_AT = '20:00';

// R15, R20: a new task falls every day from the chosen day, without end, for both, shared, without reminder.
export const presentNewCalendarTask = (day: string): CalendarTaskFormInput => ({
    title: '',
    audience: ViewerAudienceEnum.BOTH,
    isPrivate: false,
    intervalDays: String(CALENDAR_TASK_INTERVAL_MIN_DAYS),
    startsOn: day,
    endsOn: '',
    hasReminder: false,
    reminderAt: DEFAULT_REMINDER_AT,
});

// What the inputs hold, and what a server action validates again (core-frontend.md rule 14): no value is an empty input.
export const toCalendarTaskFormFields = (
    form: CalendarTaskForm,
): CalendarTaskFormInput => ({
    title: form.title,
    audience: form.audience,
    isPrivate: form.isPrivate,
    intervalDays: String(form.intervalDays),
    startsOn: form.startsOn,
    endsOn: form.endsOn ?? '',
    hasReminder: form.reminderAt !== null,
    reminderAt: form.reminderAt ?? '',
});

const readInterval = (text: string): number => {
    const interval = Number.parseInt(text, 10);
    return Number.isNaN(interval) ? CALENDAR_TASK_INTERVAL_MIN_DAYS : interval;
};

// « − Tous les 2 jours + » (R15): one day more or less, between 1 and 365.
export const presentSteppedInterval = (text: string, step: number): string =>
    String(
        Math.min(
            CALENDAR_TASK_INTERVAL_MAX_DAYS,
            Math.max(
                CALENDAR_TASK_INTERVAL_MIN_DAYS,
                readInterval(text) + step,
            ),
        ),
    );
