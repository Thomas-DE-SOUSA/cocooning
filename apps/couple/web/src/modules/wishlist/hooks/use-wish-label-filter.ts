import { filterWishesByLabel } from '@cocooning/couple-client-business-logic/wishlist';
import { useState } from 'react';
import type { WishCard } from '../view-models/wish-card.view-model';
import type { WishLabelItem } from '../view-models/wish-label.view-model';

// R6: the grid filtered by one label, or whole; a label gone from the list no longer filters.
export function useWishLabelFilter(
    cards: readonly WishCard[],
    labels: readonly WishLabelItem[],
) {
    const [chosen, setChosen] = useState<string | null>(null);
    const labelId = labels.some(({ wishLabelId }) => wishLabelId === chosen)
        ? chosen
        : null;
    return {
        labelId,
        cards: filterWishesByLabel(cards, labelId),
        choose: setChosen,
    };
}
