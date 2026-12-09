import {
    groceryPartnerPresenceOf,
    type WatchGroceryListUseCase,
} from '@cocooning/couple-client-business-logic/groceries';
import { GroceryLiveEventTypeEnum } from '@cocooning/couple-contract/groceries';
import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import { useEffect, useState } from 'react';
import { GROCERY_HIGHLIGHT_MS } from '../data/grocery-live-settings';
import { presentGroceryLiveChange } from '../presenters/grocery-live-change.presenter';
import type { GroceryGestures } from '../view-models/grocery-gestures.view-model';

type Options = {
    readonly watch: WatchGroceryListUseCase;
    readonly kind: GroceryListKind;
    readonly gestures: GroceryGestures;
    // Each change and each reconnection reads the list again (decision 0078).
    readonly onChanged: () => void;
};

// R10: while the list is open, its live signal: « Ton âme sœur est là », and the row the other just changed,
// highlighted for GROCERY_HIGHLIGHT_MS.
export function useGroceryLive({ watch, kind, gestures, onChanged }: Options) {
    const [isPartnerHere, setIsPartnerHere] = useState(false);
    const [highlighted, setHighlighted] = useState<string | null>(null);
    useEffect(() => {
        let timer: ReturnType<typeof setTimeout> | null = null;
        const highlight = (productId: string) => {
            if (timer !== null) clearTimeout(timer);
            setHighlighted(productId);
            timer = setTimeout(
                () => setHighlighted(null),
                GROCERY_HIGHLIGHT_MS,
            );
        };
        const stop = watch.execute(
            kind,
            (event) => {
                setIsPartnerHere((was) => groceryPartnerPresenceOf(event, was));
                if (event.type !== GroceryLiveEventTypeEnum.CHANGED) return;
                const change = presentGroceryLiveChange(
                    event,
                    gestures.viewer(),
                );
                if (change.viewerId !== null) gestures.learn(change.viewerId);
                if (change.highlightedProductId !== null) {
                    highlight(change.highlightedProductId);
                }
                onChanged();
            },
            onChanged,
        );
        return () => {
            stop();
            if (timer !== null) clearTimeout(timer);
        };
    }, [watch, kind, gestures, onChanged]);
    return { isPartnerHere, highlightedProductId: highlighted };
}
