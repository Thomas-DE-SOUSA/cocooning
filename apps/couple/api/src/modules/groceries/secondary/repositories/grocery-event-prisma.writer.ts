import type { DomainEvent } from '@cocooning/shared-kernel/domain';
import { toGroceryEventRows } from '../mappers';
import type { Transaction } from './groceries-prisma.access';

// The grocery_event rows of a write, in its transaction (decision 0081): one read of the last versions of their
// aggregates and one insert (core.md rule 9); the relay of messaging reads them later.
export async function appendGroceryEvents(
    tx: Transaction,
    events: ReadonlyArray<DomainEvent>,
): Promise<void> {
    if (events.length === 0) return;
    const aggregateIds = [...new Set(events.map((event) => event.aggregateId))];
    const lasts = await tx.groceryEvent.groupBy({
        by: ['aggregateId'],
        where: { aggregateId: { in: aggregateIds } },
        _max: { version: true },
    });
    await tx.groceryEvent.createMany({
        data: aggregateIds.flatMap((aggregateId) =>
            toGroceryEventRows(
                events.filter((event) => event.aggregateId === aggregateId),
                lasts.find((last) => last.aggregateId === aggregateId)?._max
                    .version ?? 0,
            ),
        ),
    });
}
