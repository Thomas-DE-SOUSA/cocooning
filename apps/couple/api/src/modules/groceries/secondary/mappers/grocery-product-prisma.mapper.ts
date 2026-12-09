import type { GroceryProduct as GroceryProductRow } from '@cocooning/couple-prisma/client';
import type { GroceryProductSnapshot } from '@cocooning/couple-server-business-logic/groceries';

// No deleted_at: a product is deleted for good (decision 0078).
export const toGroceryProductSnapshot = (
    raw: GroceryProductRow,
): GroceryProductSnapshot => ({
    id: raw.id,
    coupleId: raw.coupleId,
    ownerId: raw.ownerId,
    name: raw.name,
    normalizedName: raw.normalizedName,
    aisleId: raw.aisleId,
    version: raw.version,
    metadata: {
        createdAt: raw.createdAt.toISOString(),
        updatedAt: raw.updatedAt.toISOString(),
        deletedAt: null,
    },
});

// The columns an edit may change: never the id, the couple, the creator, the creation date or the version.
export const toGroceryProductState = (snapshot: GroceryProductSnapshot) => ({
    name: snapshot.name,
    normalizedName: snapshot.normalizedName,
    aisleId: snapshot.aisleId,
    updatedAt: new Date(snapshot.metadata.updatedAt),
});

// A new product, whole, as created by save or the starter set.
export const toNewGroceryProductRow = (snapshot: GroceryProductSnapshot) => ({
    id: snapshot.id,
    coupleId: snapshot.coupleId,
    ownerId: snapshot.ownerId,
    version: 1,
    createdAt: new Date(snapshot.metadata.createdAt),
    ...toGroceryProductState(snapshot),
});
