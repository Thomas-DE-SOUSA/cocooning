import type { GroceryProductForm } from '@cocooning/couple-client-business-logic/groceries';
import { useState } from 'react';
import type { GroceryCatalogSheetContext } from '../view-models/grocery-catalog-sheet.view-model';
import {
    type GroceryProductSheetTarget,
    GroceryProductSheetModeEnum,
} from '../view-models/grocery-aisles-screen.view-model';
import { GroceryCommandEnum } from '../view-models/grocery-command.view-model';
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
    const [isDeletionAsked, setIsDeletionAsked] = useState(false);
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
        const command = GroceryCommandEnum.DELETE_PRODUCT;
        const result = await run(command, () =>
            catalog.deleteProduct(target.productId),
        );
        if (result.success) onDone();
        else report(command, result.error, null);
    };
    return {
        form,
        isDeletionAsked,
        askDeletion: () => setIsDeletionAsked(true),
        keep: () => setIsDeletionAsked(false),
        save,
        remove,
    };
}
