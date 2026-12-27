import {
    type GroceryListKind,
    GroceryListKindEnum,
} from '@cocooning/couple-shared-kernel/enums';
import type { GroceryMissingCounts } from '../../domain/models/grocery-missing-product';

export type GroceryListSummaryView = {
    readonly kind: GroceryListKind;
    readonly missingCount: number;
};

// The two cards of the tab (decision 0087): « Chez moi » first, then « Chez mon âme sœur ».
export const toGroceryListSummaryViews = (
    counts: GroceryMissingCounts,
): ReadonlyArray<GroceryListSummaryView> => [
    { kind: GroceryListKindEnum.MINE, missingCount: counts.mine },
    { kind: GroceryListKindEnum.PARTNER, missingCount: counts.partner },
];
