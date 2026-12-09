import { useMemo, useRef } from 'react';
import { GROCERY_OWN_GESTURE_MS } from '../data/grocery-live-settings';
import type { GroceryLiveViewer } from '../presenters/grocery-live-change.presenter';
import type { GroceryGestures } from '../view-models/grocery-gestures.view-model';

type Memory = {
    readonly viewerId: string | null;
    readonly ownProductIds: ReadonlySet<string>;
    readonly acting: number;
};

const FORGOTTEN: Memory = {
    viewerId: null,
    ownProductIds: new Set(),
    acting: 0,
};

const without = (ids: ReadonlySet<string>, id: string) =>
    new Set([...ids].filter((kept) => kept !== id));

// R10: kept in a ref, read by the live hook at each signal; nothing here renders.
export function useGroceryGestures(): GroceryGestures {
    const memoryRef = useRef<Memory>(FORGOTTEN);
    return useMemo(() => {
        const change = (next: (current: Memory) => Memory) => {
            memoryRef.current = next(memoryRef.current);
        };
        return {
            viewer: (): GroceryLiveViewer => ({
                viewerId: memoryRef.current.viewerId,
                ownProductIds: memoryRef.current.ownProductIds,
                isActing: memoryRef.current.acting > 0,
            }),
            learn: (viewerId) =>
                change((current) => ({ ...current, viewerId })),
            remember: (productId) => {
                change((current) => ({
                    ...current,
                    ownProductIds: new Set([
                        ...current.ownProductIds,
                        productId,
                    ]),
                }));
                setTimeout(
                    () =>
                        change((current) => ({
                            ...current,
                            ownProductIds: without(
                                current.ownProductIds,
                                productId,
                            ),
                        })),
                    GROCERY_OWN_GESTURE_MS,
                );
            },
            whileActing: async (work) => {
                change((current) => ({
                    ...current,
                    acting: current.acting + 1,
                }));
                try {
                    return await work();
                } finally {
                    change((current) => ({
                        ...current,
                        acting: current.acting - 1,
                    }));
                }
            },
        };
    }, []);
}
