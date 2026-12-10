import type { DomainEvent } from '@cocooning/shared-kernel/domain';
import type {
    GroceryMissingCounts,
    GroceryMissingProduct,
} from '../../../domain/models/grocery-missing-product';
import { GroceryMissingProductRepository } from '../../../domain/ports/grocery-missing-product.repository';
import { GroceryList } from '../../../domain/value-objects/grocery-list.vo';
import type { GroceryOutboxInMemory } from './grocery-outbox-in-memory';

export type StoredMissingProduct = GroceryMissingProduct & {
    readonly coupleId: string;
    readonly list: GroceryList;
};

const inList =
    (coupleId: string, list: GroceryList) =>
    (row: StoredMissingProduct): boolean =>
        row.coupleId === coupleId && row.list.equals(list);

// Mimics the adapter: one row per couple, list, partner and product, written once (the unique key), the first kept; the
// events written only when a row changed.
export class GroceryMissingProductInMemoryRepository extends GroceryMissingProductRepository {
    private rows: ReadonlyArray<StoredMissingProduct> = [];

    constructor(private readonly outbox: GroceryOutboxInMemory) {
        super();
    }

    get storedRows(): ReadonlyArray<StoredMissingProduct> {
        return this.rows;
    }

    override mark(
        coupleId: string,
        lists: ReadonlyArray<GroceryList>,
        missing: GroceryMissingProduct,
        events: ReadonlyArray<DomainEvent>,
    ): Promise<void> {
        const added = lists
            .filter((list) => !this.has(coupleId, list, missing.productId))
            .map((list) => ({ ...missing, coupleId, list }));
        this.rows = [...this.rows, ...added];
        if (added.length > 0) this.outbox.append(events);
        return Promise.resolve();
    }

    override unmark(
        coupleId: string,
        list: GroceryList,
        productId: string,
        events: ReadonlyArray<DomainEvent>,
    ): Promise<void> {
        const removed = this.has(coupleId, list, productId);
        const matches = inList(coupleId, list);
        this.rows = this.rows.filter(
            (row) => !(matches(row) && row.productId === productId),
        );
        if (removed) this.outbox.append(events);
        return Promise.resolve();
    }

    override removeAllOf(coupleId: string, productId: string): Promise<void> {
        this.rows = this.rows.filter(
            (row) =>
                !(row.coupleId === coupleId && row.productId === productId),
        );
        return Promise.resolve();
    }

    override findByList(
        coupleId: string,
        list: GroceryList,
    ): Promise<ReadonlyArray<GroceryMissingProduct>> {
        return Promise.resolve(
            this.rows
                .filter(inList(coupleId, list))
                .map(({ productId, markedBy, markedAt }) => ({
                    productId,
                    markedBy,
                    markedAt,
                })),
        );
    }

    override countMissing(
        coupleId: string,
        partnerId: string,
    ): Promise<GroceryMissingCounts> {
        return Promise.resolve({
            home: this.rows.filter(inList(coupleId, GroceryList.home())).length,
            mine: this.rows.filter(
                inList(coupleId, GroceryList.mineOf(partnerId)),
            ).length,
        });
    }

    private has(
        coupleId: string,
        list: GroceryList,
        productId: string,
    ): boolean {
        return this.rows.some(
            (row) => inList(coupleId, list)(row) && row.productId === productId,
        );
    }
}
