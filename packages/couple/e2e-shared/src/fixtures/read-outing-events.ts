import type { PrismaService } from '@cocooning/couple-prisma/nest';
import type { OutboxEventRow } from './read-pairing-events';

// The outbox of a date or a date label in write order; no relay reads it (decision 0068).
export function readOutingEvents(
    prisma: PrismaService,
    aggregateId: string,
): Promise<OutboxEventRow[]> {
    return prisma.includingDeleted.outingEvent.findMany({
        where: { aggregateId },
        orderBy: { version: 'asc' },
        select: {
            eventName: true,
            coupleId: true,
            aggregateId: true,
            userId: true,
            version: true,
            published: true,
            eventData: true,
        },
    });
}
