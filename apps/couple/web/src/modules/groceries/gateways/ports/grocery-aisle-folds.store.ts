import type { GroceryAisleFolds } from '@cocooning/couple-client-business-logic/groceries';
import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';

// R4: the aisles folded or unfolded by hand on this phone, one map per list; nothing reaches the API. Read by
// useSyncExternalStore: `read` gives the same object until `write` changes it, and `subscribe` hears each write.
export abstract class GroceryAisleFoldsStore {
    abstract read(kind: GroceryListKind): GroceryAisleFolds;
    abstract write(kind: GroceryListKind, folds: GroceryAisleFolds): void;
    abstract subscribe(listener: () => void): () => void;
}
