import {
    type GroceryLiveEvent,
    GroceryLiveEventTypeEnum,
} from '@cocooning/couple-contract/groceries';

// R10: the product the other partner just changed, to highlight « Toi, à l'instant »; none for my own gestures, an
// aisle (null product) or a presence signal. How long it stays highlighted is the screen's choice.
export const groceryHighlightOf = (
    event: GroceryLiveEvent,
    viewerId: string,
): string | null => {
    if (event.type !== GroceryLiveEventTypeEnum.CHANGED) return null;
    if (event.actorId === viewerId) return null;
    return event.productId;
};

// R10: « Ton âme sœur est là », as the last presence signal says; a change leaves it as it was.
export const groceryPartnerPresenceOf = (
    event: GroceryLiveEvent,
    wasPresent: boolean,
): boolean =>
    event.type === GroceryLiveEventTypeEnum.PRESENCE
        ? event.partnerPresent
        : wasPresent;
