import { z } from 'zod';

export const CalendarTaskParamsRequestSchema = z.object({
    calendarTaskId: z.uuid(),
});

export type CalendarTaskParamsRequest = z.infer<
    typeof CalendarTaskParamsRequestSchema
>;

// The occurrence of a task, by the day it falls (R17).
export const CalendarTaskCompletionParamsRequestSchema =
    CalendarTaskParamsRequestSchema.extend({
        scheduledOn: z.iso.date(),
    });

export type CalendarTaskCompletionParamsRequest = z.infer<
    typeof CalendarTaskCompletionParamsRequestSchema
>;
