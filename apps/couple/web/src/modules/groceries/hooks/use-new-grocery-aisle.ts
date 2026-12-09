import type { GroceryAisleForm } from '@cocooning/couple-client-business-logic/groceries';
import type { GroceryAisleResponse } from '@cocooning/couple-contract/groceries';
import { useCallback, useState } from 'react';
import type { GroceryCatalogGateway } from '../gateways/ports/grocery-catalog.gateway';
import type { NewGroceryAisleSlot } from '../view-models/grocery-aisle-choice.view-model';
import {
    GroceryCommandEnum,
    type GroceryFailureReport,
} from '../view-models/grocery-command.view-model';
import { useGroceryAisleForm } from './use-grocery-aisle-form';
import { useGroceryCommandRunner } from './use-grocery-command-runner';

type Options = {
    readonly catalog: GroceryCatalogGateway;
    readonly report: GroceryFailureReport;
    readonly onCreated: (aisle: GroceryAisleResponse) => void;
};

// R8: « ＋ Nouveau rayon » in « Nouveau produit »: a name typed on the spot, the aisle created then chosen at once.
export function useNewGroceryAisle({
    catalog,
    report,
    onCreated,
}: Options): NewGroceryAisleSlot {
    const form = useGroceryAisleForm('');
    const { run, isBusy } = useGroceryCommandRunner();
    const [isOpen, setIsOpen] = useState(false);
    const create = useCallback(
        async (values: GroceryAisleForm) => {
            const result = await run(GroceryCommandEnum.CREATE_AISLE, () =>
                catalog.createAisle(values),
            );
            if (!result.success) {
                report(GroceryCommandEnum.CREATE_AISLE, result.error, null);
                return;
            }
            form.reset({ name: '' });
            setIsOpen(false);
            onCreated(result.value);
        },
        [catalog, report, onCreated, run, form],
    );
    return {
        form,
        isOpen,
        isPending: isBusy,
        onOpen: () => setIsOpen(true),
        onCancel: () => setIsOpen(false),
        onCreate: (values) => void create(values),
    };
}
