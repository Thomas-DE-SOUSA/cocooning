import { GroceriesExceptionCodeEnum } from '@cocooning/couple-contract/groceries';
import { GroceryAisle } from '../../../domain/models/grocery-aisle.aggregate';
import type { GroceryAisleSnapshot } from '../../../domain/models/grocery-aisle.aggregate.type';
import type { DomainEvent } from '@cocooning/shared-kernel/domain';
import { GroceryAisleRepository } from '../../../domain/ports/grocery-aisle.repository';
import type { GroceryOutboxInMemory } from './grocery-outbox-in-memory';
import { VersionedSnapshots } from './versioned-snapshots';

const rebuild = (snapshot: GroceryAisleSnapshot): GroceryAisle =>
    GroceryAisle.fromSnapshot(structuredClone(snapshot));

const inShopOrder = (
    left: GroceryAisleSnapshot,
    right: GroceryAisleSnapshot,
): number =>
    left.position - right.position ||
    left.metadata.createdAt.localeCompare(right.metadata.createdAt) ||
    left.id.localeCompare(right.id);

// Mimics the adapter: optimistic version, couple, deletion for good, the order of the shop, the events with the state.
export class GroceryAisleInMemoryRepository extends GroceryAisleRepository {
    private readonly table = new VersionedSnapshots<GroceryAisleSnapshot>(
        GroceriesExceptionCodeEnum.GROCERY_AISLE_VERSION_CONFLICT,
    );

    constructor(private readonly outbox: GroceryOutboxInMemory) {
        super();
    }

    get storedSnapshots(): ReadonlyArray<GroceryAisleSnapshot> {
        return this.table.all;
    }

    seed(aisle: GroceryAisle): void {
        this.table.store(aisle.toSnapshot());
    }

    override save(aisle: GroceryAisle): Promise<void> {
        return Promise.resolve().then(() => {
            this.table.store(aisle.toSnapshot());
            this.outbox.append(aisle.getDomainEvents());
        });
    }

    override saveAll(aisles: ReadonlyArray<GroceryAisle>): Promise<void> {
        return Promise.resolve().then(() =>
            aisles.forEach((aisle) => this.table.store(aisle.toSnapshot())),
        );
    }

    override delete(aisle: GroceryAisle): Promise<void> {
        return Promise.resolve().then(() => {
            this.table.remove(aisle.toSnapshot());
            this.outbox.append(aisle.getDomainEvents());
        });
    }

    override reorder(
        coupleId: string,
        aisleIds: ReadonlyArray<string>,
        events: ReadonlyArray<DomainEvent>,
    ): Promise<void> {
        return Promise.resolve().then(() => {
            this.of(coupleId)
                .filter(({ id }) => aisleIds.includes(id))
                .forEach((snapshot) =>
                    this.table.replace({
                        ...snapshot,
                        position: aisleIds.indexOf(snapshot.id),
                    }),
                );
            this.outbox.append(events);
        });
    }

    override findById(
        coupleId: string,
        aisleId: string,
    ): Promise<GroceryAisle | null> {
        const found = this.of(coupleId).find(({ id }) => id === aisleId);
        return Promise.resolve(found === undefined ? null : rebuild(found));
    }

    override findAll(coupleId: string): Promise<ReadonlyArray<GroceryAisle>> {
        return Promise.resolve(
            this.of(coupleId).sort(inShopOrder).map(rebuild),
        );
    }

    private of(coupleId: string): GroceryAisleSnapshot[] {
        return this.table.all.filter(
            (snapshot) => snapshot.coupleId === coupleId,
        );
    }
}
