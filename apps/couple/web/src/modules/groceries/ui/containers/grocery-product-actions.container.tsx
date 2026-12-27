'use client';

import { useGroceryProductDeletion } from '../../hooks/use-grocery-product-deletion';
import type { GroceryProductEditTarget } from '../../view-models/grocery-aisles-screen.view-model';
import type { GroceryCatalogSheetContext } from '../../view-models/grocery-catalog-sheet.view-model';
import { GroceryCommandEnum } from '../../view-models/grocery-command.view-model';
import { GroceryProductActionsSheetView } from '../views/grocery-product-actions-sheet.view';

type Props = {
    readonly target: GroceryProductEditTarget;
    readonly context: GroceryCatalogSheetContext;
    readonly onEdit: (target: GroceryProductEditTarget) => void;
};

// R7, decision 0085: what a long press on a product of the list offers; its drawer is posed by the caller.
export function GroceryProductActionsContainer(props: Props) {
    const deletion = useGroceryProductDeletion(props.context);
    const { pending } = props.context;
    return (
        <GroceryProductActionsSheetView
            name={props.target.name}
            isDeleting={pending === GroceryCommandEnum.DELETE_PRODUCT}
            isBusy={pending !== null}
            isDeletionAsked={deletion.isDeletionAsked}
            onEdit={() => props.onEdit(props.target)}
            onAskDeletion={deletion.askDeletion}
            onConfirmDeletion={() =>
                void deletion.remove(props.target.productId)
            }
            onKeep={deletion.keep}
        />
    );
}
