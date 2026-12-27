import type { GroceryProductForm } from '@cocooning/couple-client-business-logic/groceries';
import type { GroceryCatalogSheetContext } from '../view-models/grocery-catalog-sheet.view-model';
import {
    type GroceryProductSheetTarget,
    GroceryProductSheetModeEnum,
} from '../view-models/grocery-aisles-screen.view-model';
import { GroceryCommandEnum } from '../view-models/grocery-command.view-model';
import { useGroceryProductDeletion } from './use-grocery-product-deletion';
import { useGroceryProductForm } from './use-grocery-product-form';

const nameOf = (target: GroceryProductSheetTarget): string =>
    target.mode === GroceryProductSheetModeEnum.EDIT ? target.name : '';

// R6, R7: a product added from « Rayons » starts « on l'a » everywhere; one of the couple is renamed or moved, or
// deleted from the three lists after « Supprimer des trois listes ».
export function useGroceryProductSheet(
    target: GroceryProductSheetTarget,
    context: GroceryCatalogSheetContext,
) {
    const form = useGroceryProductForm(nameOf(target), target.aisleId);
    const deletion = useGroceryProductDeletion(context);
    const { catalog, run, report, onDone } = context;
    const save = async (values: GroceryProductForm) => {
        const isEdit = target.mode === GroceryProductSheetModeEnum.EDIT;
        const command = isEdit
            ? GroceryCommandEnum.EDIT_PRODUCT
            : GroceryCommandEnum.CREATE_PRODUCT;
        const result = await run(command, () =>
            isEdit
                ? catalog.editProduct(target.productId, values)
                : catalog.createProduct(
                      { ...values, missing: false },
                      context.kind,
                  ),
        );
        if (result.success) onDone();
        else report(command, result.error, null);
    };
    const remove = async () => {
        if (target.mode !== GroceryProductSheetModeEnum.EDIT) return;
        await deletion.remove(target.productId);
    };
    return {
        form,
        isDeletionAsked: deletion.isDeletionAsked,
        askDeletion: deletion.askDeletion,
        keep: deletion.keep,
        save,
        remove,
    };
}
