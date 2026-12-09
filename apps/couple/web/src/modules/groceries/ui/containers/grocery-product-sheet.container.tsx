'use client';

import { useGroceryProductSheet } from '../../hooks/use-grocery-product-sheet';
import type { GroceryAisleOption } from '../../view-models/grocery-aisle-choice.view-model';
import {
    type GroceryProductSheetTarget,
    GroceryProductSheetModeEnum,
} from '../../view-models/grocery-aisles-screen.view-model';
import type { GroceryCatalogSheetContext } from '../../view-models/grocery-catalog-sheet.view-model';
import { GroceryCommandEnum } from '../../view-models/grocery-command.view-model';
import { GroceryProductSheetView } from '../views/grocery-product-sheet.view';

type Props = {
    readonly target: GroceryProductSheetTarget;
    readonly aisles: readonly GroceryAisleOption[];
    readonly context: GroceryCatalogSheetContext;
    readonly onClose: () => void;
};

// R6, R7: the sheet of a product opened from « Rayons »; its drawer is posed by the caller.
export function GroceryProductSheetContainer(props: Props) {
    const sheet = useGroceryProductSheet(props.target, props.context);
    const { pending } = props.context;
    return (
        <GroceryProductSheetView
            isEdit={props.target.mode === GroceryProductSheetModeEnum.EDIT}
            form={sheet.form}
            aisles={props.aisles}
            isSaving={
                pending === GroceryCommandEnum.CREATE_PRODUCT ||
                pending === GroceryCommandEnum.EDIT_PRODUCT
            }
            isDeleting={pending === GroceryCommandEnum.DELETE_PRODUCT}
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
