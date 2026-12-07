import type { OutingLabelResponse } from '@cocooning/couple-contract/outings';

export const OutingLabelSheetModeEnum = {
    CREATE: 'CREATE',
    EDIT: 'EDIT',
} as const;

// A new label from the date sheet, or one of the couple to rename, recolour or delete, with the dates I see carrying it
// (R7, R8).
export type OutingLabelSheetTarget =
    | {
          readonly mode: typeof OutingLabelSheetModeEnum.CREATE;
          readonly labels: readonly OutingLabelResponse[];
      }
    | {
          readonly mode: typeof OutingLabelSheetModeEnum.EDIT;
          readonly label: OutingLabelResponse;
          readonly useCount: number;
      };

export const OutingLabelCommandEnum = {
    CREATE: 'CREATE',
    EDIT: 'EDIT',
    DELETE: 'DELETE',
} as const;

export type OutingLabelCommand =
    (typeof OutingLabelCommandEnum)[keyof typeof OutingLabelCommandEnum];
