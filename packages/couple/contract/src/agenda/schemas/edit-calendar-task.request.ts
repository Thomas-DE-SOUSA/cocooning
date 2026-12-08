import type { z } from 'zod';
import { CalendarTaskDetailsSchema } from './calendar-task-details.zod';

// R19: every field is sent again; only the author changes the visibility (R20).
export const EditCalendarTaskRequestSchema = CalendarTaskDetailsSchema;

export type EditCalendarTaskRequest = z.infer<
    typeof EditCalendarTaskRequestSchema
>;
