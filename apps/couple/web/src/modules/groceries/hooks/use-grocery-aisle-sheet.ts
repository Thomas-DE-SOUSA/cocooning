import {
    type GroceryAisleForm,
    remainingGroceryProductCountOf,
} from '@cocooning/couple-client-business-logic/groceries';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { GROCERIES_NAMESPACE } from '../data/groceries-i18n-namespace';
import {
    type GroceryAisleSheetTarget,
    GroceryProductSheetModeEnum,
} from '../view-models/grocery-aisles-screen.view-model';
import type { GroceryCatalogSheetContext } from '../view-models/grocery-catalog-sheet.view-model';
import { GroceryCommandEnum } from '../view-models/grocery-command.view-model';
import { useGroceryAisleForm } from './use-grocery-aisle-form';

// R8: a new aisle goes last; an aisle is renamed, or deleted when empty, else the toast says how many products are left.
export function useGroceryAisleSheet(
    target: GroceryAisleSheetTarget,
    context: GroceryCatalogSheetContext,
) {
    const { t } = useTranslation(GROCERIES_NAMESPACE);
    const isEdit = target.mode === GroceryProductSheetModeEnum.EDIT;
    const form = useGroceryAisleForm(isEdit ? target.name : '');
    const [isDeletionAsked, setIsDeletionAsked] = useState(false);
    const { catalog, run, report, onDone } = context;
    const save = async (values: GroceryAisleForm) => {
        const command = isEdit
            ? GroceryCommandEnum.RENAME_AISLE
            : GroceryCommandEnum.CREATE_AISLE;
        const result = await run(command, () =>
            isEdit
                ? catalog.renameAisle(target.aisleId, values)
                : catalog.createAisle(values),
        );
        if (result.success) onDone();
        else report(command, result.error, null);
    };
    const remove = async () => {
        if (!isEdit) return;
        const command = GroceryCommandEnum.DELETE_AISLE;
        const result = await run(command, () =>
            catalog.deleteAisle(target.aisleId),
        );
        if (result.success) {
            onDone();
            return;
        }
        const left = remainingGroceryProductCountOf(result.error);
        const description =
            left === null ? null : t('aisleSheet.notEmpty', { count: left });
        report(command, result.error, description);
        setIsDeletionAsked(false);
    };
    return {
        form,
        isEdit,
        isDeletionAsked,
        askDeletion: () => setIsDeletionAsked(true),
        keep: () => setIsDeletionAsked(false),
        save,
        remove,
    };
}
