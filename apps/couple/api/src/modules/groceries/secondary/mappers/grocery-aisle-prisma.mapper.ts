import type { GroceryAisle as GroceryAisleRow } from '@cocooning/couple-prisma/client';
import type { GroceryAisleSnapshot } from '@cocooning/couple-server-business-logic/groceries';

// No deleted_at: an aisle is deleted for good (decision 0078).
export const toGroceryAisleSnapshot = (
    raw: GroceryAisleRow,
): GroceryAisleSnapshot => ({
    id: raw.id,
    coupleId: raw.coupleId,
    ownerId: raw.ownerId,
    name: raw.name,
    position: raw.position,
    version: raw.version,
    metadata: {
        createdAt: raw.createdAt.toISOString(),
        updatedAt: raw.updatedAt.toISOString(),
        deletedAt: null,
    },
});

// A new aisle, whole, as created by save or the starter set.
export const toNewGroceryAisleRow = (snapshot: GroceryAisleSnapshot) => ({
    id: snapshot.id,
    coupleId: snapshot.coupleId,
    ownerId: snapshot.ownerId,
    name: snapshot.name,
    position: snapshot.position,
    version: 1,
    createdAt: new Date(snapshot.metadata.createdAt),
    updatedAt: new Date(snapshot.metadata.updatedAt),
});

// The columns a rename changes: never the place, which the order of the aisles alone writes (R8).
export const toGroceryAisleState = (snapshot: GroceryAisleSnapshot) => ({
    name: snapshot.name,
    updatedAt: new Date(snapshot.metadata.updatedAt),
});
