import type { LabelColor } from '@cocooning/couple-shared-kernel/enums';
import type { WishLabel } from '../../domain/models/wish-label.aggregate';

export type WishLabelView = {
    readonly wishLabelId: string;
    readonly name: string;
    readonly color: LabelColor;
    readonly updatedAt: Date;
};

export const toWishLabelView = (label: WishLabel): WishLabelView => {
    const { id, name, color } = label.toSnapshot();
    return { wishLabelId: id, name, color, updatedAt: label.updatedAt };
};

export const toWishLabelViews = (
    labels: ReadonlyArray<WishLabel>,
): ReadonlyArray<WishLabelView> => labels.map(toWishLabelView);
