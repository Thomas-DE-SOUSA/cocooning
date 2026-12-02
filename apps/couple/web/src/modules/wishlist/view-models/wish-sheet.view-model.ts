import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { WishFormInput } from '@cocooning/couple-client-business-logic/wishlist';

export const WishSheetModeEnum = {
    CREATE: 'CREATE',
    EDIT: 'EDIT',
} as const;

// A new wish from « Mes envies », or my wish written back in the form (R5) with its current photo.
export type WishSheetTarget =
    | { readonly mode: typeof WishSheetModeEnum.CREATE }
    | {
          readonly mode: typeof WishSheetModeEnum.EDIT;
          readonly wishId: string;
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

// R3: the wish is saved, its photo was refused at the given step.
export type WishPhotoFailure = {
    readonly step: WishPhotoStep;
    readonly error: ApiError;
};
