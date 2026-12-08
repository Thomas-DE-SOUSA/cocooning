import type { z } from 'zod';
import { CalendarTaskDetailsSchema } from './calendar-task-details.zod';

export const CreateCalendarTaskRequestSchema = CalendarTaskDetailsSchema;

export type CreateCalendarTaskRequest = z.infer<
    typeof CreateCalendarTaskRequestSchema
>;
