import {
    CalendarEventAudienceEnum,
    CalendarEventVisibilityEnum,
} from '@cocooning/couple-shared-kernel/enums';
import { z } from 'zod';

// One occurrence done (R17): who checked it and when, for « Fait par toi à 8:12 ».
export const CalendarTaskCompletionResponseSchema = z.object({
    scheduledOn: z.string(),
    doneOn: z.string(),
    doneBy: z.string(),
    recordedAt: z.string(),
});

export type CalendarTaskCompletionResponse = z.infer<
    typeof CalendarTaskCompletionResponseSchema
>;

// The CalendarTaskView of the use cases; completions of the last CALENDAR_TASK_COMPLETION_WINDOW_DAYS, by day.
export const CalendarTaskResponseSchema = z.object({
    calendarTaskId: z.string(),
    ownerId: z.string(),
    isOwner: z.boolean(),
    title: z.string(),
    audience: z.enum(Object.values(CalendarEventAudienceEnum)),
    visibility: z.enum(Object.values(CalendarEventVisibilityEnum)),
    intervalDays: z.number(),
    anchorOn: z.string(),
    endsOn: z.string().nullable(),
    reminderAt: z.string().nullable(),
    completions: z.array(CalendarTaskCompletionResponseSchema),
    updatedAt: z.string(),
});

export type CalendarTaskResponse = z.infer<typeof CalendarTaskResponseSchema>;

// The visible tasks, in creation order.
export const CalendarTaskListResponseSchema = z.object({
    items: z.array(CalendarTaskResponseSchema),
});

export type CalendarTaskListResponse = z.infer<
    typeof CalendarTaskListResponseSchema
>;
