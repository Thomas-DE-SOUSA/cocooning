import { groceryHighlightOf } from '@cocooning/couple-client-business-logic/groceries';
import {
    type GroceryLiveEvent,
    GroceryLiveEventTypeEnum,
} from '@cocooning/couple-contract/groceries';

// What this phone knows of itself: its partner id once learnt, the products it just changed, and whether one of its
// commands is on its way (a new product has no id before the API answers).
export type GroceryLiveViewer = {
    readonly viewerId: string | null;
    readonly ownProductIds: ReadonlySet<string>;
    readonly isActing: boolean;
};

export type GroceryLiveChange = {
    readonly viewerId: string | null;
    readonly highlightedProductId: string | null;
};

const isOwnGesture = (
    event: { readonly productId: string | null },
    viewer: GroceryLiveViewer,
): boolean =>
    viewer.isActing ||
    (event.productId !== null && viewer.ownProductIds.has(event.productId));

// R10: the API sends each gesture back to its author too. The PWA does not know its own userId (no route gives it): it
// learns it from the first signal of one of its own gestures, then groceryHighlightOf tells the other's gestures apart.
// Until then, a signal this phone did not cause is the other's.
export function presentGroceryLiveChange(
    event: GroceryLiveEvent,
    viewer: GroceryLiveViewer,
): GroceryLiveChange {
    if (event.type !== GroceryLiveEventTypeEnum.CHANGED) {
        return { viewerId: viewer.viewerId, highlightedProductId: null };
    }
    if (viewer.viewerId !== null) {
        return {
            viewerId: viewer.viewerId,
            highlightedProductId: groceryHighlightOf(event, viewer.viewerId),
        };
    }
    if (isOwnGesture(event, viewer)) {
        return { viewerId: event.actorId, highlightedProductId: null };
    }
    return { viewerId: null, highlightedProductId: event.productId };
}
