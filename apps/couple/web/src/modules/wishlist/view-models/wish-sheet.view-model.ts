import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { WishFormInput } from '@cocooning/couple-client-business-logic/wishlist';

export const WishSheetModeEnum = {
    CREATE: 'CREATE',
    EDIT: 'EDIT',
} as const;

// The sheet serves a wish and a gift idea (R2 to R6, R14); an idea has no label, its form keeps labelId null.
export const CardKindEnum = {
    WISH: 'WISH',
    GIFT_IDEA: 'GIFT_IDEA',
} as const;

export type CardKind = (typeof CardKindEnum)[keyof typeof CardKindEnum];

// The keys of the wishlist namespace a sheet reads, worded for a wish or for an idea.
export type SheetKeys = {
    readonly createTitle: string;
    readonly editTitle: string;
    readonly description: string;
    readonly create: string;
    readonly levelLegend: string;
    // The prefix of the level names: « Très envie » for a wish, « Beaucoup » for an idea (R4, R14).
    readonly levels: string;
    readonly photoPreview: string;
    readonly photoFromLink: string;
    readonly created: string;
    readonly saved: string;
    readonly photoFailed: string;
    readonly photoNotFound: string;
};

// A new wish or idea, or mine written back in the form (R5, R16) with its current photo; cardId is the wish or idea id.
export type SheetTarget =
    | { readonly mode: typeof WishSheetModeEnum.CREATE }
    | {
          readonly mode: typeof WishSheetModeEnum.EDIT;
          readonly cardId: string;
          readonly formInput: WishFormInput;
          readonly photoSrc: string | null;
      };

export const WishPhotoChoiceEnum = {
    NONE: 'NONE',
    CURRENT: 'CURRENT',
    FILE: 'FILE',
    LINK: 'LINK',
} as const;

// R2, R3: no photo, the photo the wish has, a photo picked on the phone, or the image « Remplir » found.
export type WishPhotoChoice =
    | { readonly kind: typeof WishPhotoChoiceEnum.NONE }
    | {
          readonly kind: typeof WishPhotoChoiceEnum.CURRENT;
          readonly src: string;
      }
    | {
          readonly kind: typeof WishPhotoChoiceEnum.FILE;
          readonly file: File;
          readonly previewUrl: string;
      }
    | {
          readonly kind: typeof WishPhotoChoiceEnum.LINK;
          readonly imageUrl: string;
      };

// What follows the save of the details for the photo (R2, R3).
export const WishPhotoStepEnum = {
    KEEP: 'KEEP',
    UPLOAD: 'UPLOAD',
    FROM_LINK: 'FROM_LINK',
    REMOVE: 'REMOVE',
} as const;

export type WishPhotoStep =
    (typeof WishPhotoStepEnum)[keyof typeof WishPhotoStepEnum];

export type CreatedWish = { readonly wishId: string };

export type CreatedGiftIdea = { readonly giftIdeaId: string };

// R3: the wish or idea is saved, its photo was refused at the given step.
export type WishPhotoFailure = {
    readonly step: WishPhotoStep;
    readonly error: ApiError;
};
