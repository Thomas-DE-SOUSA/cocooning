import {
    type NewGroceryProductForm,
    takenGroceryProductIdOf,
} from '@cocooning/couple-client-business-logic/groceries';
import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import { useCallback, useState } from 'react';
import type { GroceryCatalogGateway } from '../gateways/ports/grocery-catalog.gateway';
import {
    GroceryCommandEnum,
    type GroceryFailureReport,
} from '../view-models/grocery-command.view-model';
import type { GroceryGestures } from '../view-models/grocery-gestures.view-model';
import type { TakenGroceryProduct } from '../view-models/grocery-list-screen.view-model';
import { useGroceryCommandRunner } from './use-grocery-command-runner';

type Options = {
    readonly catalog: GroceryCatalogGateway;
    readonly kind: GroceryListKind;
    readonly gestures: GroceryGestures;
    readonly report: GroceryFailureReport;
    readonly onCreated: () => void;
};

// R6: the new product is created in its aisle, missing in this list when « Il manque » is on; its live signal is this
// phone's own. A name already taken is not an error to toast: the sheet offers the existing product instead.
export function useNewGroceryProduct(options: Options) {
    const { catalog, kind, gestures, report, onCreated } = options;
    const { run, isBusy } = useGroceryCommandRunner();
    const [taken, setTaken] = useState<TakenGroceryProduct | null>(null);
    const create = useCallback(
        async (form: NewGroceryProductForm) => {
            setTaken(null);
            const result = await gestures.whileActing(() =>
                run(GroceryCommandEnum.CREATE_PRODUCT, () =>
                    catalog.createProduct(form, kind),
                ),
            );
            if (result.success) {
                gestures.remember(result.value.productId);
                onCreated();
                return;
            }
            const takenId = takenGroceryProductIdOf(result.error);
            if (takenId !== null)
                setTaken({ productId: takenId, name: form.name });
            else report(GroceryCommandEnum.CREATE_PRODUCT, result.error, null);
        },
        [catalog, kind, gestures, report, onCreated, run],
    );
    return { create, taken, isPending: isBusy };
}
