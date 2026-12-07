import type { PrismaService } from '@cocooning/couple-prisma/nest';
import type { DomainEvent } from '@cocooning/shared-kernel/domain';
import { toOutingEventRows } from '../mappers';

type Transaction = PrismaService['current'];

// The outbox rows of a save, in the transaction of the state (decision 0021).
export async function appendOutingEvents(
    tx: Transaction,
    aggregateId: string,
    events: ReadonlyArray<DomainEvent>,
): Promise<void> {
    if (events.length === 0) return;
    const last = await tx.outingEvent.aggregate({
        where: { aggregateId },
        _max: { version: true },
    });
    await tx.outingEvent.createMany({
        data: toOutingEventRows(events, last._max.version ?? 0),
    });
}
