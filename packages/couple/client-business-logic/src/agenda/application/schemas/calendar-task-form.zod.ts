import { CALENDAR_EVENT_TITLE_MAX_LENGTH } from '@cocooning/couple-shared-kernel/limits';
import { z } from 'zod';
import type { Translator } from '../../../shared/translator';
import { ViewerAudienceEnum } from '../../domain/enums/viewer-audience.enum';
import { checkCalendarEventAudience } from './calendar-event-audience.zod';
import { createCalendarEventMomentFields } from './calendar-event-moment.zod';
import {
    checkCalendarTaskSchedule,
    intervalDaysText,
} from './calendar-task-schedule.zod';

// R15, R20 as the API checks them. audience is who does the task seen by the partner who fills the form; startsOn is
// « À partir du » (anchorOn), endsOn « Jusqu'au » or null; reminderAt is kept only when hasReminder is on.
export const createCalendarTaskFormSchema = (t: Translator) => {
    const { startsOn, endsOn, startsAt } = createCalendarEventMomentFields(t);
    return z
        .object({
            title: z
                .string()
                .trim()
                .min(1, t('form.title.errors.required'))
                .max(
                    CALENDAR_EVENT_TITLE_MAX_LENGTH,
                    t('form.title.errors.tooLong'),
                ),
            audience: z.enum(Object.values(ViewerAudienceEnum), {
                error: t('form.audience.errors.required'),
            }),
            isPrivate: z.boolean(),
            intervalDays: intervalDaysText(t),
            startsOn,
            endsOn,
            hasReminder: z.boolean(),
            reminderAt: startsAt,
        })
        .superRefine(checkCalendarTaskSchedule(t))
        .superRefine(checkCalendarEventAudience(t))
        .transform(({ hasReminder, reminderAt, ...task }) => ({
            ...task,
            reminderAt: hasReminder ? reminderAt : null,
        }));
};

export type CalendarTaskForm = z.output<
    ReturnType<typeof createCalendarTaskFormSchema>
>;

export type CalendarTaskFormInput = z.input<
    ReturnType<typeof createCalendarTaskFormSchema>
>;
