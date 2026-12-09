import type { GroceryCommand } from '../view-models/grocery-command.view-model';

// Keys of the groceries namespace: the title of the failure toast of each command.
export const GROCERY_FAILURE_KEYS: Readonly<Record<GroceryCommand, string>> = {
    MARK_MISSING: 'toast.markFailed',
    UNMARK_MISSING: 'toast.unmarkFailed',
    CREATE_PRODUCT: 'toast.createProductFailed',
    EDIT_PRODUCT: 'toast.editProductFailed',
    DELETE_PRODUCT: 'toast.deleteProductFailed',
    CREATE_AISLE: 'toast.createAisleFailed',
    RENAME_AISLE: 'toast.renameAisleFailed',
    REORDER_AISLES: 'toast.reorderAislesFailed',
    DELETE_AISLE: 'toast.deleteAisleFailed',
};
