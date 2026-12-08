import type { Prisma } from '@cocooning/couple-prisma/client';
import { CalendarEventVisibilityEnum } from '@cocooning/couple-shared-kernel/enums';
import { toDayColumn } from '../mappers';

// R20: the shared tasks of the couple and the partner's own private tasks, in the query (core-backend.md rule 12).
export const visibleTo = (
    coupleId: string,
    userId: string,
): Prisma.CalendarTaskWhereInput => ({
    coupleId,
    OR: [
        { visibility: CalendarEventVisibilityEnum.SHARED },
        { ownerId: userId },
    ],
});

// R21, across couples: the reminder hour (HH:MM strings compare in order) has come, and nothing was sent on that day.
export const withReminderDue = (
    day: string,
    time: string,
): Prisma.CalendarTaskWhereInput => ({
    reminderAt: { not: null, lte: time },
    OR: [
        { lastRemindedOn: null },
        { lastRemindedOn: { lt: toDayColumn(day) } },
    ],
});

export const CREATION_ORDER: Prisma.CalendarTaskOrderByWithRelationInput[] = [
    { createdAt: 'asc' },
    { id: 'asc' },
];
