import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { GroceryAislesReorderedEvent } from '../events/grocery-aisles-reordered.event';

// R8, decision 0081: the order of the aisles is the couple's; its fact is told to the other partner.
export const groceryAislesReorderedEventOf = (
    { coupleId, userId }: ExecutionContext,
    now: Date,
): GroceryAislesReorderedEvent =>
    new GroceryAislesReorderedEvent({
        coupleId,
        userId,
        aggregateId: coupleId,
        occurredAt: now,
        data: null,
    });
