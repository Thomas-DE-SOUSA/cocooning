import type { PrismaService } from '@cocooning/couple-prisma/nest';
import type { OutboxEventRow } from './read-pairing-events';

// The outbox of a product, an aisle or the order of the aisles of a couple, in write order (decision 0081).
export function readGroceryEvents(
    prisma: PrismaService,
    aggregateId: string,
): Promise<OutboxEventRow[]> {
    return prisma.includingDeleted.groceryEvent.findMany({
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
