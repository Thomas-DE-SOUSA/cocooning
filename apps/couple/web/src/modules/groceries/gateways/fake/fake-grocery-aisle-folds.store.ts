import {
    type GroceryAisleFolds,
    NO_GROCERY_AISLE_FOLDS,
} from '@cocooning/couple-client-business-logic/groceries';
import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import { GroceryAisleFoldsStore } from '../ports/grocery-aisle-folds.store';

// The folds of each list, in memory.
export class FakeGroceryAisleFoldsStore extends GroceryAisleFoldsStore {
    readonly saved = new Map<GroceryListKind, GroceryAisleFolds>();
    private readonly listeners = new Set<() => void>();

    override read(kind: GroceryListKind): GroceryAisleFolds {
        return this.saved.get(kind) ?? NO_GROCERY_AISLE_FOLDS;
    }

    override write(kind: GroceryListKind, folds: GroceryAisleFolds): void {
        this.saved.set(kind, folds);
        this.listeners.forEach((listener) => listener());
    }

    override subscribe(listener: () => void): () => void {
        this.listeners.add(listener);
        return () => this.listeners.delete(listener);
    }
}
