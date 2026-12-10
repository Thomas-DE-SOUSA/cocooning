import type { DomainEvent } from '@cocooning/shared-kernel/domain';
import type { GroceryAisle } from '../models/grocery-aisle.aggregate';

// The aisles are the couple's (R5): every read is scoped by coupleId. Deleted for good, never softly: the foreign key of
// the products refuses to delete an aisle that still has some (decision 0078).
export abstract class GroceryAisleRepository {
    // Creates or renames, with the events of the aisle in grocery_event, one transaction (decision 0081); a stale version
    // throws GROCERY_AISLE_VERSION_CONFLICT.
    abstract save(aisle: GroceryAisle): Promise<void>;
    // New aisles only (the starter set), in one statement, without events; nothing for an empty list.
    abstract saveAll(aisles: ReadonlyArray<GroceryAisle>): Promise<void>;
    // With the events of the aisle; a product still in the aisle throws GROCERY_AISLE_NOT_EMPTY, a stale version
    // GROCERY_AISLE_VERSION_CONFLICT.
    abstract delete(aisle: GroceryAisle): Promise<void>;
    // R8: each aisle takes the place of its index, in one statement, with the fact of the new order.
    abstract reorder(
        coupleId: string,
        aisleIds: ReadonlyArray<string>,
        events: ReadonlyArray<DomainEvent>,
    ): Promise<void>;
    abstract findById(
        coupleId: string,
        aisleId: string,
    ): Promise<GroceryAisle | null>;
    // In the order of the shop: by place, then by creation.
    abstract findAll(coupleId: string): Promise<ReadonlyArray<GroceryAisle>>;
}
