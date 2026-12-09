import {
    type GroceryListKind,
    GroceryListKindEnum,
} from '@cocooning/couple-shared-kernel/enums';
import type { GroceryMissingCounts } from '../../domain/models/grocery-missing-product';

export type GroceryListSummaryView = {
    readonly kind: GroceryListKind;
    readonly missingCount: number;
};

// The two cards of the tab: « Chez nous » first, then my « Chez moi ».
export const toGroceryListSummaryViews = (
    counts: GroceryMissingCounts,
): ReadonlyArray<GroceryListSummaryView> => [
    { kind: GroceryListKindEnum.HOME, missingCount: counts.home },
    { kind: GroceryListKindEnum.MINE, missingCount: counts.mine },
];
