import {
    CalendarEventAudienceEnum,
    CalendarEventVisibilityEnum,
} from '@cocooning/couple-shared-kernel/enums';
import {
    CALENDAR_EVENT_TITLE_MAX_LENGTH,
    CALENDAR_TASK_INTERVAL_MAX_DAYS,
    CALENDAR_TASK_INTERVAL_MIN_DAYS,
} from '@cocooning/couple-shared-kernel/limits';
import { z } from 'zod';

// Days YYYY-MM-DD and the reminder HH:MM of Paris (decision 0047).
const DaySchema = z.iso.date();

// The task form, sent whole at creation and at each edit (R15, R19, R20, decision 0076).
// The domain checks the order of the days and that a private task is for its author (R20).
export const CalendarTaskDetailsSchema = z.object({
    title: z.string().trim().min(1).max(CALENDAR_EVENT_TITLE_MAX_LENGTH),
    audience: z.enum(Object.values(CalendarEventAudienceEnum)),
    visibility: z.enum(Object.values(CalendarEventVisibilityEnum)),
    intervalDays: z
        .number()
        .int()
        .min(CALENDAR_TASK_INTERVAL_MIN_DAYS)
        .max(CALENDAR_TASK_INTERVAL_MAX_DAYS),
    anchorOn: DaySchema,
    endsOn: DaySchema.nullable(),
    reminderAt: z.iso.time({ precision: -1 }).nullable(),
});

export type CalendarTaskDetails = z.infer<typeof CalendarTaskDetailsSchema>;
