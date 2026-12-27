import type { GroceryListResponse } from '@cocooning/couple-contract/groceries';
import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import { useCallback } from 'react';
import { useDrawerTarget } from '@/shared/application/drawer-target/use-drawer-target';
import { useLongPress } from '@/shared/application/long-press/use-long-press';
import type { GroceryCatalogGateway } from '../gateways/ports/grocery-catalog.gateway';
import { groceryProductTargetOf } from '../presenters/grocery-product-target.presenter';
import type {
    GroceryProductEditTarget,
    GroceryProductSheetTarget,
} from '../view-models/grocery-aisles-screen.view-model';
import type { GroceryCatalogSheetContext } from '../view-models/grocery-catalog-sheet.view-model';
import type { GroceryFailureReport } from '../view-models/grocery-command.view-model';
import { useGroceryCommandRunner } from './use-grocery-command-runner';

type Params = {
    readonly list: GroceryListResponse;
    readonly catalog: GroceryCatalogGateway;
    readonly kind: GroceryListKind;
    readonly report: GroceryFailureReport;
    readonly reread: () => Promise<void>;
};

// R7 on the list (decision 0085): a product held down opens « Modifier » and « Supprimer »; « Modifier » swaps that
// sheet for the one of « Rayons ». After a command the sheet closes and the list is read again.
export function useGroceryProductActions(params: Params) {
    const { list, catalog, kind, report, reread } = params;
    const runner = useGroceryCommandRunner();
    const actions = useDrawerTarget<GroceryProductEditTarget>();
    const sheet = useDrawerTarget<GroceryProductSheetTarget>();
    const { open: openActions } = actions;
    const pressHandlersOf = useLongPress(
        useCallback(
            (productId: string) => {
                const target = groceryProductTargetOf(list, productId);
                if (target !== null) openActions(target);
            },
            [list, openActions],
        ),
    );
    const edit = (target: GroceryProductEditTarget) => {
        actions.close();
        sheet.open(target);
    };
    const contextOf = (close: () => void): GroceryCatalogSheetContext => ({
        catalog,
        kind,
        run: runner.run,
        pending: runner.pending,
        report,
        onDone: () => {
            close();
            void reread();
        },
    });
    return { actions, sheet, pressHandlersOf, edit, contextOf };
}
