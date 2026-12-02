import {
    LabelColorEnum,
    type WishDesireLevel,
} from '@cocooning/couple-shared-kernel/enums';
import type { WishSheetTarget } from './wish-sheet.view-model';

// The colour of a card: its label's, neutral without a label (decision 0057).
export const WishTintEnum = {
    ...LabelColorEnum,
    NEUTRAL: 'NEUTRAL',
} as const;

export type WishTint = (typeof WishTintEnum)[keyof typeof WishTintEnum];

// A wish of a grid or of « À offrir », ready to show.
export type WishCard = {
    readonly wishId: string;
    readonly href: string;
    readonly title: string;
    readonly price: string | null;
    readonly desireLevel: WishDesireLevel;
    readonly hearts: number;
    readonly tint: WishTint;
    // The label shown, null without one or when it was deleted meanwhile (R6).
    readonly labelId: string | null;
    readonly labelName: string | null;
    readonly photoSrc: string | null;
    readonly isSetAside: boolean;
    readonly claimedByMe: boolean;
    // R5: my wish written back in the sheet; null on a wish of the other.
    readonly edition: WishSheetTarget | null;
};
