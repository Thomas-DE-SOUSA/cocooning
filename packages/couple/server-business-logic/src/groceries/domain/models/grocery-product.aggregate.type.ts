import type {
    EntityMetadata,
    EntityMetadataSnapshot,
} from '@cocooning/shared-kernel/domain';
import type { GroceryProductId } from '../value-objects/grocery-product-id.vo';
import type { GroceryProductName } from '../value-objects/grocery-product-name.vo';

export type GroceryProductProps = {
    readonly id: GroceryProductId;
    readonly coupleId: string;
    readonly ownerId: string;
    name: GroceryProductName;
    aisleId: string;
    readonly version: number;
    metadata: EntityMetadata;
};

export type CreateGroceryProductInput = {
    readonly coupleId: string;
    readonly ownerId: string;
    readonly name: GroceryProductName;
    readonly aisleId: string;
};

export type GroceryProductSnapshot = {
    readonly id: string;
    readonly coupleId: string;
    readonly ownerId: string;
    readonly name: string;
    readonly normalizedName: string;
    readonly aisleId: string;
    readonly version: number;
    readonly metadata: EntityMetadataSnapshot;
};
