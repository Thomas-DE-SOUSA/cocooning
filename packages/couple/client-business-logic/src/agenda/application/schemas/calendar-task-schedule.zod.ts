import {
    CALENDAR_TASK_INTERVAL_MAX_DAYS,
    CALENDAR_TASK_INTERVAL_MIN_DAYS,
} from '@cocooning/couple-shared-kernel/limits';
import { z } from 'zod';
import type { Translator } from '../../../shared/translator';

const WHOLE_NUMBER = /^\d+$/;

type ScheduleFields = {
    readonly startsOn: string;
    readonly endsOn: string | null;
    readonly hasReminder: boolean;
    readonly reminderAt: string | null;
};

const isInterval = (text: string): boolean =>
    WHOLE_NUMBER.test(text) &&
    Number(text) >= CALENDAR_TASK_INTERVAL_MIN_DAYS &&
    Number(text) <= CALENDAR_TASK_INTERVAL_MAX_DAYS;

// R15: « tous les N jours » typed as text, a whole number of CALENDAR_TASK_INTERVAL_MIN_DAYS to CALENDAR_TASK_INTERVAL_MAX_DAYS.
export const intervalDaysText = (t: Translator) =>
    z
        .string()
        .trim()
        .min(1, { error: t('form.interval.errors.required'), abort: true })
        .refine(isInterval, { error: t('form.interval.errors.outOfRange') })
        .transform(Number);

// R15, as CalendarTaskRecurrence checks it: the last day may be the first one; a reminder switched on needs its hour.
export const checkCalendarTaskSchedule =
    (t: Translator) =>
    (schedule: ScheduleFields, context: z.RefinementCtx): void => {
        const { startsOn, endsOn, hasReminder, reminderAt } = schedule;
        if (endsOn !== null && endsOn < startsOn) {
            context.addIssue({
                code: 'custom',
                path: ['endsOn'],
                message: t('form.moment.errors.endsOnBeforeStartsOn'),
            });
        }
        if (hasReminder && reminderAt === null) {
            context.addIssue({
                code: 'custom',
                path: ['reminderAt'],
                message: t('form.reminder.errors.required'),
            });
        }
    };
