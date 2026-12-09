import {
    type GroceryAisleFolds,
    GroceryAisleFoldsSchema,
    NO_GROCERY_AISLE_FOLDS,
} from '@cocooning/couple-client-business-logic/groceries';
import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import { GROCERY_AISLE_FOLDS_STORAGE_KEY } from '../../data/grocery-live-settings';
import { GroceryAisleFoldsStore } from '../ports/grocery-aisle-folds.store';

const keyOf = (kind: GroceryListKind): string =>
    `${GROCERY_AISLE_FOLDS_STORAGE_KEY}.${kind}`;

const parse = (raw: string | null): GroceryAisleFolds => {
    if (raw === null) return NO_GROCERY_AISLE_FOLDS;
    const folds = GroceryAisleFoldsSchema.safeParse(JSON.parse(raw));
    return folds.success ? folds.data : NO_GROCERY_AISLE_FOLDS;
};

const readStorage = (kind: GroceryListKind): GroceryAisleFolds => {
    try {
        return parse(localStorage.getItem(keyOf(kind)));
    } catch {
        // Private window, blocked storage or a value that is not JSON: the default folds are harmless.
        return NO_GROCERY_AISLE_FOLDS;
    }
};

// R4: localStorage, a convenience of this phone, read once per list then kept in memory, so that folding still works
// for the page when the storage refuses, and read always gives the same object between two writes.
export class LocalStorageGroceryAisleFoldsStore extends GroceryAisleFoldsStore {
    private readonly memory = new Map<GroceryListKind, GroceryAisleFolds>();
    private readonly listeners = new Set<() => void>();

    override read(kind: GroceryListKind): GroceryAisleFolds {
        const kept = this.memory.get(kind);
        if (kept !== undefined) return kept;
        const stored = readStorage(kind);
        this.memory.set(kind, stored);
        return stored;
    }

    override write(kind: GroceryListKind, folds: GroceryAisleFolds): void {
        this.memory.set(kind, folds);
        try {
            localStorage.setItem(keyOf(kind), JSON.stringify(folds));
        } catch {
            // Storage refused: the fold holds in memory until the page closes, nothing else depends on it.
        }
        this.listeners.forEach((listener) => listener());
    }

    override subscribe(listener: () => void): () => void {
        this.listeners.add(listener);
        return () => this.listeners.delete(listener);
    }
}
