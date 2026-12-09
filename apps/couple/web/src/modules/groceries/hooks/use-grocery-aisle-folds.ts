import {
    NO_GROCERY_AISLE_FOLDS,
    toggleGroceryAisleFold,
} from '@cocooning/couple-client-business-logic/groceries';
import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import { useCallback, useSyncExternalStore } from 'react';
import type { GroceryAisleFoldsStore } from '../gateways/ports/grocery-aisle-folds.store';

type FoldableAisle = {
    readonly aisleId: string;
    readonly missingCount: number;
};

const SERVER_FOLDS = () => NO_GROCERY_AISLE_FOLDS;

// R4: the server renders the default folds (no localStorage there); the browser reads the ones kept on this phone,
// and each touch writes the new map back.
export function useGroceryAisleFolds(
    store: GroceryAisleFoldsStore,
    kind: GroceryListKind,
) {
    const subscribe = useCallback(
        (listener: () => void) => store.subscribe(listener),
        [store],
    );
    const folds = useSyncExternalStore(
        subscribe,
        () => store.read(kind),
        SERVER_FOLDS,
    );
    const toggle = useCallback(
        (aisle: FoldableAisle) =>
            store.write(kind, toggleGroceryAisleFold(folds, aisle)),
        [folds, store, kind],
    );
    return { folds, toggle };
}
