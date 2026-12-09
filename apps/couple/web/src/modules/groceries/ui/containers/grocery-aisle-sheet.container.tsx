'use client';

import { useGroceryAisleSheet } from '../../hooks/use-grocery-aisle-sheet';
import type { GroceryAisleSheetTarget } from '../../view-models/grocery-aisles-screen.view-model';
import type { GroceryCatalogSheetContext } from '../../view-models/grocery-catalog-sheet.view-model';
import { GroceryCommandEnum } from '../../view-models/grocery-command.view-model';
import { GroceryAisleSheetView } from '../views/grocery-aisle-sheet.view';

type Props = {
    readonly target: GroceryAisleSheetTarget;
    readonly context: GroceryCatalogSheetContext;
    readonly onClose: () => void;
};

// R8: the sheet of an aisle opened from « Rayons »; its drawer is posed by the caller.
export function GroceryAisleSheetContainer(props: Props) {
    const sheet = useGroceryAisleSheet(props.target, props.context);
    const { pending } = props.context;
    return (
        <GroceryAisleSheetView
            isEdit={sheet.isEdit}
            form={sheet.form}
            isSaving={
                pending === GroceryCommandEnum.CREATE_AISLE ||
                pending === GroceryCommandEnum.RENAME_AISLE
            }
            isDeleting={pending === GroceryCommandEnum.DELETE_AISLE}
            isBusy={pending !== null}
            isDeletionAsked={sheet.isDeletionAsked}
            onCancel={props.onClose}
            onSave={(values) => void sheet.save(values)}
            onAskDeletion={sheet.askDeletion}
            onConfirmDeletion={() => void sheet.remove()}
            onKeep={sheet.keep}
        />
    );
}
