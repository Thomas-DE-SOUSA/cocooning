import { z } from 'zod';

// R18: the day it was done, the day it fell or today in Paris; the domain checks which.
export const CheckCalendarTaskRequestSchema = z.object({
    doneOn: z.iso.date(),
});

export type CheckCalendarTaskRequest = z.infer<
    typeof CheckCalendarTaskRequestSchema
>;
