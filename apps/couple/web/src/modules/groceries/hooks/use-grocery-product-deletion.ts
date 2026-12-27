import { useState } from 'react';
import type { GroceryCatalogSheetContext } from '../view-models/grocery-catalog-sheet.view-model';
import { GroceryCommandEnum } from '../view-models/grocery-command.view-model';

// R7: a product leaves the three lists only after « Supprimer des trois listes », asked once more.
export function useGroceryProductDeletion(context: GroceryCatalogSheetContext) {
    const [isDeletionAsked, setIsDeletionAsked] = useState(false);
    const { catalog, run, report, onDone } = context;
    const remove = async (productId: string) => {
        const command = GroceryCommandEnum.DELETE_PRODUCT;
        const result = await run(command, () =>
            catalog.deleteProduct(productId),
        );
        if (result.success) onDone();
        else report(command, result.error, null);
    };
    return {
        isDeletionAsked,
        askDeletion: () => setIsDeletionAsked(true),
        keep: () => setIsDeletionAsked(false),
        remove,
    };
}
