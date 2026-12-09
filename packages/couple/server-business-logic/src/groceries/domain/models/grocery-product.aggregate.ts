import { AggregateRoot, EntityMetadata } from '@cocooning/shared-kernel/domain';
import { GroceryProductId } from '../value-objects/grocery-product-id.vo';
import { GroceryProductName } from '../value-objects/grocery-product-name.vo';
import type {
    CreateGroceryProductInput,
    GroceryProductProps,
    GroceryProductSnapshot,
} from './grocery-product.aggregate.type';

const INITIAL_VERSION = 1;

// R5: a product of the couple, in one aisle, offered in the three lists. Whether it is missing is not its state but
// a row of the list (decision 0078). No domain event: nothing reacts to the groceries.
export class GroceryProduct extends AggregateRoot {
    private constructor(private readonly props: GroceryProductProps) {
        super();
    }

    static create(input: CreateGroceryProductInput, now: Date): GroceryProduct {
        return new GroceryProduct({
            ...input,
            id: GroceryProductId.generate(),
            version: INITIAL_VERSION,
            metadata: EntityMetadata.create(now),
        });
    }

    static fromSnapshot(snapshot: GroceryProductSnapshot): GroceryProduct {
        return new GroceryProduct({
            id: GroceryProductId.from(snapshot.id),
            coupleId: snapshot.coupleId,
            ownerId: snapshot.ownerId,
            name: GroceryProductName.from(snapshot.name),
            aisleId: snapshot.aisleId,
            version: snapshot.version,
            metadata: EntityMetadata.fromSnapshot(snapshot.metadata),
        });
    }

    // R7: either partner renames a product or moves it to another aisle, in one edit.
    edit(name: GroceryProductName, aisleId: string, now: Date): void {
        this.props.name = name;
        this.props.aisleId = aisleId;
        this.props.metadata = this.props.metadata.recordUpdate(now);
    }

    get id(): GroceryProductId {
        return this.props.id;
    }

    get name(): string {
        return this.props.name.value;
    }

    get aisleId(): string {
        return this.props.aisleId;
    }

    get updatedAt(): Date {
        return this.props.metadata.updatedAt;
    }

    toSnapshot(): GroceryProductSnapshot {
        return {
            id: this.props.id.getValue(),
            coupleId: this.props.coupleId,
            ownerId: this.props.ownerId,
            name: this.props.name.value,
            normalizedName: this.props.name.normalized,
            aisleId: this.props.aisleId,
            version: this.props.version,
            metadata: this.props.metadata.toSnapshot(),
        };
    }
}
