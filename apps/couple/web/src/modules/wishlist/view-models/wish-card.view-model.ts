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

// What a card of a grid or a row of « À offrir » shows, for a wish as for a gift idea.
export type WishCardFace = {
    readonly href: string;
    readonly title: string;
    readonly price: string | null;
    readonly desireLevel: WishDesireLevel;
    readonly hearts: number;
    readonly tint: WishTint;
    readonly labelName: string | null;
    readonly photoSrc: string | null;
    readonly isSetAside: boolean;
};

// A wish of a grid or of « À offrir », ready to show.
export type WishCard = WishCardFace & {
    readonly wishId: string;
    // The label shown, null without one or when it was deleted meanwhile (R6).
    readonly labelId: string | null;
    readonly claimedByMe: boolean;
    // R5: my wish written back in the sheet; null on a wish of the other.
    readonly edition: WishSheetTarget | null;
};
