import type { Prisma } from '@cocooning/couple-prisma/client';

// A task and every completion, by day (R17).
export const CALENDAR_TASK_INCLUDE = {
    completions: { orderBy: { scheduledOn: 'asc' } },
} as const satisfies Prisma.CalendarTaskInclude;

export type CalendarTaskRow = Prisma.CalendarTaskGetPayload<{
    include: typeof CALENDAR_TASK_INCLUDE;
}>;
