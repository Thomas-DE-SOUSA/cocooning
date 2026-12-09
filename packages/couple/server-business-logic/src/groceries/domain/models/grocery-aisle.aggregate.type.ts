import type {
    EntityMetadata,
    EntityMetadataSnapshot,
} from '@cocooning/shared-kernel/domain';
import type { GroceryAisleId } from '../value-objects/grocery-aisle-id.vo';
import type { GroceryAisleName } from '../value-objects/grocery-aisle-name.vo';

export type GroceryAisleProps = {
    readonly id: GroceryAisleId;
    readonly coupleId: string;
    readonly ownerId: string;
    name: GroceryAisleName;
    readonly position: number;
    readonly version: number;
    metadata: EntityMetadata;
};

export type CreateGroceryAisleInput = {
    readonly coupleId: string;
    readonly ownerId: string;
    readonly name: GroceryAisleName;
    readonly position: number;
};

export type GroceryAisleSnapshot = {
    readonly id: string;
    readonly coupleId: string;
    readonly ownerId: string;
    readonly name: string;
    readonly position: number;
    readonly version: number;
    readonly metadata: EntityMetadataSnapshot;
};
