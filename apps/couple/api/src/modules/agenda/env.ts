import { z } from 'zod';

export const agendaEnvSchema = z.object({
    CALENDAR_TASK_REMINDER_SCHEDULER_ENABLED: z.stringbool(),
});

export type AgendaEnv = z.infer<typeof agendaEnvSchema>;
