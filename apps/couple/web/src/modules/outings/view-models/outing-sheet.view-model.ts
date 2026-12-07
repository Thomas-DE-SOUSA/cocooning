import type { OutingFormInput } from '@cocooning/couple-client-business-logic/outings';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { OutingVisibility } from '@cocooning/couple-shared-kernel/enums';

export const OutingSheetModeEnum = {
    CREATE: 'CREATE',
    EDIT: 'EDIT',
} as const;

// A new date, empty or filled by a place found (R9), or a date written back in the form with its photo (R3). The author
// of a date to do may make it private again; nobody else, and never once done (R2, R13).
export type OutingSheetTarget =
    | {
          readonly mode: typeof OutingSheetModeEnum.CREATE;
          readonly formInput: OutingFormInput;
      }
    | {
          readonly mode: typeof OutingSheetModeEnum.EDIT;
          readonly outingId: string;
          readonly formInput: OutingFormInput;
          readonly visibility: OutingVisibility;
          readonly canMakePrivate: boolean;
          readonly photoSrc: string | null;
      };

export const OutingPhotoChoiceEnum = {
    NONE: 'NONE',
    CURRENT: 'CURRENT',
    FILE: 'FILE',
    LINK: 'LINK',
} as const;

// R3, R6: no photo, the photo the date has, a photo picked on the phone, or the image « Remplir » found.
export type OutingPhotoChoice =
    | { readonly kind: typeof OutingPhotoChoiceEnum.NONE }
    | {
          readonly kind: typeof OutingPhotoChoiceEnum.CURRENT;
          readonly src: string;
      }
    | {
          readonly kind: typeof OutingPhotoChoiceEnum.FILE;
          readonly file: File;
          readonly previewUrl: string;
      }
    | {
          readonly kind: typeof OutingPhotoChoiceEnum.LINK;
          readonly imageUrl: string;
      };

// What follows the save of the details for the photo (R3, R6).
export const OutingPhotoStepEnum = {
    KEEP: 'KEEP',
    UPLOAD: 'UPLOAD',
    FROM_LINK: 'FROM_LINK',
    REMOVE: 'REMOVE',
} as const;

export type OutingPhotoStep =
    (typeof OutingPhotoStepEnum)[keyof typeof OutingPhotoStepEnum];

export type CreatedOuting = { readonly outingId: string };

// The date is saved; « Pour qui » or its photo was refused after (R2, R6).
export const OutingSaveFollowUpEnum = {
    VISIBILITY: 'VISIBILITY',
    PHOTO: 'PHOTO',
} as const;

export type OutingSaveFailure =
    | {
          readonly followUp: typeof OutingSaveFollowUpEnum.VISIBILITY;
          readonly error: ApiError;
      }
    | {
          readonly followUp: typeof OutingSaveFollowUpEnum.PHOTO;
          readonly step: OutingPhotoStep;
          readonly error: ApiError;
      };
