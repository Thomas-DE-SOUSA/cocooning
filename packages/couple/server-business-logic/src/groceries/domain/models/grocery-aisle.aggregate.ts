import { AggregateRoot, EntityMetadata } from '@cocooning/shared-kernel/domain';
import { GroceryAisleId } from '../value-objects/grocery-aisle-id.vo';
import { GroceryAisleName } from '../value-objects/grocery-aisle-name.vo';
import type {
    CreateGroceryAisleInput,
    GroceryAisleProps,
    GroceryAisleSnapshot,
} from './grocery-aisle.aggregate.type';

const INITIAL_VERSION = 1;

// R5, R8: an aisle of the couple, the same in the three lists, at its place in the order of the shop. No domain event:
// nothing reacts to the groceries (decision 0078); the live signal is sent by the use cases.
export class GroceryAisle extends AggregateRoot {
    private constructor(private readonly props: GroceryAisleProps) {
        super();
    }

    static create(input: CreateGroceryAisleInput, now: Date): GroceryAisle {
        return new GroceryAisle({
            ...input,
            id: GroceryAisleId.generate(),
            version: INITIAL_VERSION,
            metadata: EntityMetadata.create(now),
        });
    }

    static fromSnapshot(snapshot: GroceryAisleSnapshot): GroceryAisle {
        return new GroceryAisle({
            ...snapshot,
            id: GroceryAisleId.from(snapshot.id),
            name: GroceryAisleName.from(snapshot.name),
            metadata: EntityMetadata.fromSnapshot(snapshot.metadata),
        });
    }

    // R8: either partner renames an aisle; its place is changed by the order of the aisles alone.
    rename(name: GroceryAisleName, now: Date): void {
        this.props.name = name;
        this.props.metadata = this.props.metadata.recordUpdate(now);
    }

    get id(): GroceryAisleId {
        return this.props.id;
    }

    get name(): string {
        return this.props.name.value;
    }

    get position(): number {
        return this.props.position;
    }

    get updatedAt(): Date {
        return this.props.metadata.updatedAt;
    }

    toSnapshot(): GroceryAisleSnapshot {
        return {
            id: this.props.id.getValue(),
            coupleId: this.props.coupleId,
            ownerId: this.props.ownerId,
            name: this.props.name.value,
            position: this.props.position,
            version: this.props.version,
            metadata: this.props.metadata.toSnapshot(),
        };
    }
}
