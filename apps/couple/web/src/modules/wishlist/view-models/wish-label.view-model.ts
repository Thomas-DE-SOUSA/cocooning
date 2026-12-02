import type { LabelColor } from '@cocooning/couple-shared-kernel/enums';

// A wish label of the couple (R6), as the screens show, filter and pick it.
export type WishLabelItem = {
    readonly wishLabelId: string;
    readonly name: string;
    readonly color: LabelColor;
};
