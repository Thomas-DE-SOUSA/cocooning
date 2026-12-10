import { GroceriesExceptionCodeEnum } from '@cocooning/couple-contract/groceries';
import { GroceriesException } from '../../../domain/exceptions/groceries.exception';
import { GroceryProduct } from '../../../domain/models/grocery-product.aggregate';
import type { GroceryProductSnapshot } from '../../../domain/models/grocery-product.aggregate.type';
import { GroceryProductRepository } from '../../../domain/ports/grocery-product.repository';
import type { GroceryOutboxInMemory } from './grocery-outbox-in-memory';
import { VersionedSnapshots } from './versioned-snapshots';

const rebuild = (snapshot: GroceryProductSnapshot): GroceryProduct =>
    GroceryProduct.fromSnapshot(structuredClone(snapshot));

// Mimics the adapter: optimistic version, couple, deletion for good, the unique reduced name of a couple, and the events
// with the state (none for the starter set).
export class GroceryProductInMemoryRepository extends GroceryProductRepository {
    private readonly table = new VersionedSnapshots<GroceryProductSnapshot>(
        GroceriesExceptionCodeEnum.GROCERY_PRODUCT_VERSION_CONFLICT,
    );

    constructor(private readonly outbox: GroceryOutboxInMemory) {
        super();
    }

    get storedSnapshots(): ReadonlyArray<GroceryProductSnapshot> {
        return this.table.all;
    }

    seed(product: GroceryProduct): void {
        this.store(product);
    }

    override save(product: GroceryProduct): Promise<void> {
        return Promise.resolve().then(() => {
            this.store(product);
            this.outbox.append(product.getDomainEvents());
        });
    }

    override saveAll(products: ReadonlyArray<GroceryProduct>): Promise<void> {
        return Promise.resolve().then(() =>
            products.forEach((product) => this.store(product)),
        );
    }

    override delete(product: GroceryProduct): Promise<void> {
        return Promise.resolve().then(() => {
            this.table.remove(product.toSnapshot());
            this.outbox.append(product.getDomainEvents());
        });
    }

    override findById(
        coupleId: string,
        productId: string,
    ): Promise<GroceryProduct | null> {
        return this.first(coupleId, ({ id }) => id === productId);
    }

    override findByNormalizedName(
        coupleId: string,
        normalizedName: string,
    ): Promise<GroceryProduct | null> {
        return this.first(
            coupleId,
            (snapshot) => snapshot.normalizedName === normalizedName,
        );
    }

    override findAll(coupleId: string): Promise<ReadonlyArray<GroceryProduct>> {
        return Promise.resolve(this.of(coupleId).map(rebuild));
    }

    override count(coupleId: string): Promise<number> {
        return Promise.resolve(this.of(coupleId).length);
    }

    override countInAisle(coupleId: string, aisleId: string): Promise<number> {
        return Promise.resolve(
            this.of(coupleId).filter((snapshot) => snapshot.aisleId === aisleId)
                .length,
        );
    }

    private first(
        coupleId: string,
        matches: (snapshot: GroceryProductSnapshot) => boolean,
    ): Promise<GroceryProduct | null> {
        const found = this.of(coupleId).find(matches);
        return Promise.resolve(found === undefined ? null : rebuild(found));
    }

    private of(coupleId: string): ReadonlyArray<GroceryProductSnapshot> {
        return this.table.all.filter(
            (snapshot) => snapshot.coupleId === coupleId,
        );
    }

    private store(product: GroceryProduct): void {
        const snapshot = product.toSnapshot();
        const holder = this.of(snapshot.coupleId).find(
            ({ id, normalizedName }) =>
                normalizedName === snapshot.normalizedName &&
                id !== snapshot.id,
        );
        if (holder !== undefined)
            throw new GroceriesException({
                code: GroceriesExceptionCodeEnum.GROCERY_PRODUCT_NAME_TAKEN,
                message: 'In-memory unique reduced name',
            });
        this.table.store(snapshot);
    }
}
