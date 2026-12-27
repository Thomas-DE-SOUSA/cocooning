import type { DomainEvent } from '@cocooning/shared-kernel/domain';
import type {
    GroceryMissingCounts,
    GroceryMissingProduct,
} from '../models/grocery-missing-product';
import type { GroceryList } from '../value-objects/grocery-list.vo';

// R2, decisions 0078 and 0087: « il manque » is a row of a list, « on l'a » its absence. A list is the home of one
// partner: its rows carry that partner. Both gestures are idempotent: the last one wins, without a lock.
export abstract class GroceryMissingProductRepository {
    // Writes the row in each list where it is not yet; a product gone meanwhile throws GROCERY_PRODUCT_NOT_FOUND.
    // The events go to grocery_event in the same transaction, only when a row was written: a mark already there tells
    // nobody (decision 0081).
    abstract mark(
        coupleId: string,
        lists: ReadonlyArray<GroceryList>,
        missing: GroceryMissingProduct,
        events: ReadonlyArray<DomainEvent>,
    ): Promise<void>;
    // The events only when a row was removed.
    abstract unmark(
        coupleId: string,
        list: GroceryList,
        productId: string,
        events: ReadonlyArray<DomainEvent>,
    ): Promise<void>;
    // R7: a product deleted leaves both lists.
    abstract removeAllOf(coupleId: string, productId: string): Promise<void>;
    abstract findByList(
        coupleId: string,
        list: GroceryList,
    ): Promise<ReadonlyArray<GroceryMissingProduct>>;
    abstract countMissing(
        coupleId: string,
        mine: GroceryList,
        partner: GroceryList,
    ): Promise<GroceryMissingCounts>;
}
