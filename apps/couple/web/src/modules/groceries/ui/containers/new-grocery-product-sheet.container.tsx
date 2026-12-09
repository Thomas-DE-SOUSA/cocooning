'use client';

import type {
    GroceryAisleResponse,
    GroceryListResponse,
} from '@cocooning/couple-contract/groceries';
import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import { useCallback, useMemo, useState } from 'react';
import type { GroceryCatalogGateway } from '../../gateways/ports/grocery-catalog.gateway';
import { useNewGroceryAisle } from '../../hooks/use-new-grocery-aisle';
import { useNewGroceryProduct } from '../../hooks/use-new-grocery-product';
import { useNewGroceryProductForm } from '../../hooks/use-new-grocery-product-form';
import type { GroceryAisleOption } from '../../view-models/grocery-aisle-choice.view-model';
import type { GroceryFailureReport } from '../../view-models/grocery-command.view-model';
import type { GroceryGestures } from '../../view-models/grocery-gestures.view-model';
import { NewGroceryProductSheetView } from '../views/new-grocery-product-sheet.view';

type Props = {
    readonly kind: GroceryListKind;
    readonly name: string;
    readonly list: GroceryListResponse;
    readonly catalog: GroceryCatalogGateway;
    readonly gestures: GroceryGestures;
    readonly report: GroceryFailureReport;
    readonly onCreated: () => void;
    readonly onCancel: () => void;
    readonly onUseTaken: (productId: string) => void;
};

// R6, R8: « Nouveau produit », and an aisle created on the spot is chosen at once, before the list is read again.
export function NewGroceryProductSheetContainer(props: Props) {
    const form = useNewGroceryProductForm(props.name);
    const [created, setCreated] = useState<readonly GroceryAisleOption[]>([]);
    const product = useNewGroceryProduct(props);
    const onAisleCreated = useCallback(
        (aisle: GroceryAisleResponse) => {
            setCreated((current) => [...current, aisle]);
            form.setValue('aisleId', aisle.aisleId, { shouldValidate: true });
        },
        [form],
    );
    const newAisle = useNewGroceryAisle({
        catalog: props.catalog,
        report: props.report,
        onCreated: onAisleCreated,
    });
    const aisles = useMemo(() => {
        const known = props.list.aisles.map(({ aisleId, name }) => ({
            aisleId,
            name,
        }));
        const ids = new Set(known.map(({ aisleId }) => aisleId));
        return [
            ...known,
            ...created.filter(({ aisleId }) => !ids.has(aisleId)),
        ];
    }, [props.list.aisles, created]);
    return (
        <NewGroceryProductSheetView
            kind={props.kind}
            form={form}
            aisles={aisles}
            newAisle={newAisle}
            taken={product.taken}
            isPending={product.isPending}
            onCancel={props.onCancel}
            onCreate={(values) => void product.create(values)}
            onUseTaken={props.onUseTaken}
        />
    );
}
