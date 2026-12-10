import type { DomainEvent } from '@cocooning/shared-kernel/domain';

// The rows of grocery_event that the three repositories write with their state, as the adapters do (decision 0081).
export class GroceryOutboxInMemory {
    private events: ReadonlyArray<DomainEvent> = [];

    get persistedEvents(): ReadonlyArray<DomainEvent> {
        return this.events;
    }

    append(events: ReadonlyArray<DomainEvent>): void {
        this.events = [...this.events, ...events];
    }
}
