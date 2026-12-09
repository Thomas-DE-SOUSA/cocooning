import type { GroceryRefusal } from '@cocooning/couple-client-business-logic/groceries';

// What a grocery screen sends, one at a time; each has the title of its failure toast (`data/grocery-toast-keys.ts`).
export const GroceryCommandEnum = {
    MARK_MISSING: 'MARK_MISSING',
    UNMARK_MISSING: 'UNMARK_MISSING',
    CREATE_PRODUCT: 'CREATE_PRODUCT',
    EDIT_PRODUCT: 'EDIT_PRODUCT',
    DELETE_PRODUCT: 'DELETE_PRODUCT',
    CREATE_AISLE: 'CREATE_AISLE',
    RENAME_AISLE: 'RENAME_AISLE',
    REORDER_AISLES: 'REORDER_AISLES',
    DELETE_AISLE: 'DELETE_AISLE',
} as const;

export type GroceryCommand =
    (typeof GroceryCommandEnum)[keyof typeof GroceryCommandEnum];

// After a refusal: back to sign-in, read the list again (the other partner changed it meanwhile), or only say it.
export const GroceryFailureFollowUpEnum = {
    SIGN_IN: 'SIGN_IN',
    REFRESH: 'REFRESH',
    NONE: 'NONE',
} as const;

export type GroceryFailureFollowUp =
    (typeof GroceryFailureFollowUpEnum)[keyof typeof GroceryFailureFollowUpEnum];

// The toast of a refused command (`useGroceryFailure`): it says what follows, the caller reads the list again on REFRESH.
export type GroceryFailureReport = (
    command: GroceryCommand,
    error: GroceryRefusal,
    description: string | null,
) => GroceryFailureFollowUp;
