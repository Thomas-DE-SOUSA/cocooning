import type { WishLabelListResponse } from '@cocooning/couple-contract/wishlist';
import type { WishLabelItem } from '../view-models/wish-label.view-model';

export type WishLabelIndex = ReadonlyMap<string, WishLabelItem>;

// R6: the wish labels of the couple in creation order, as the API lists them.
export const presentWishLabels = (
    list: WishLabelListResponse,
): WishLabelItem[] =>
    list.items.map(({ wishLabelId, name, color }) => ({
        wishLabelId,
        name,
        color,
    }));

export const indexWishLabels = (
    labels: readonly WishLabelItem[],
): WishLabelIndex => new Map(labels.map((label) => [label.wishLabelId, label]));

// The labels read by the page, then those created in the open wish sheet and not read yet.
export const mergeWishLabels = (
    read: readonly WishLabelItem[],
    created: readonly WishLabelItem[],
): readonly WishLabelItem[] => {
    const readIds = new Set(read.map(({ wishLabelId }) => wishLabelId));
    return [
        ...read,
        ...created.filter(({ wishLabelId }) => !readIds.has(wishLabelId)),
    ];
};
