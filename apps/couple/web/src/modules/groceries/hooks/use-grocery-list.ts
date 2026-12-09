import type { GroceryRefusal } from '@cocooning/couple-client-business-logic/groceries';
import type { GroceryListResponse } from '@cocooning/couple-contract/groceries';
import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import { useCallback, useMemo, useRef, useState } from 'react';
import type { GroceryListGateway } from '../gateways/ports/grocery-list.gateway';
import {
    applyGroceryToggles,
    type GroceryPendingToggles,
    withGroceryProductMissing,
} from '../presenters/grocery-optimistic.presenter';
import {
    type GroceryFailureFollowUp,
    GroceryFailureFollowUpEnum,
} from '../view-models/grocery-command.view-model';
import { useGroceryListReading } from './use-grocery-list-reading';

type Options = {
    readonly gateway: GroceryListGateway;
    readonly kind: GroceryListKind;
    readonly initial: GroceryListResponse;
    readonly onGesture: (productId: string) => void;
    readonly onToggleFailed: (
        missing: boolean,
        error: GroceryRefusal,
    ) => GroceryFailureFollowUp;
};

const withoutToggle = (toggles: GroceryPendingToggles, productId: string) =>
    Object.fromEntries(
        Object.entries(toggles).filter(([id]) => id !== productId),
    );

// R2: a gesture shows at once and is answered by the API (optimistic), on top of every re-read until then; a refused
// one comes back. Of two quick touches on a product, only the last answer counts.
export function useGroceryList(options: Options) {
    const { gateway, kind, onGesture, onToggleFailed } = options;
    const reading = useGroceryListReading(gateway, kind, options.initial);
    const { setList, reread } = reading;
    const [toggles, setToggles] = useState<GroceryPendingToggles>({});
    const lastToggleRef = useRef(new Map<string, number>());
    const setMissing = useCallback(
        async (productId: string, missing: boolean) => {
            const sent = (lastToggleRef.current.get(productId) ?? 0) + 1;
            lastToggleRef.current.set(productId, sent);
            setToggles((current) => ({ ...current, [productId]: missing }));
            onGesture(productId);
            const result = missing
                ? await gateway.markMissing(kind, productId)
                : await gateway.unmarkMissing(kind, productId);
            if (lastToggleRef.current.get(productId) !== sent) return;
            setToggles((current) => withoutToggle(current, productId));
            if (result.success) {
                setList((list) =>
                    withGroceryProductMissing(list, productId, missing),
                );
                return;
            }
            const followUp = onToggleFailed(missing, result.error);
            if (followUp === GroceryFailureFollowUpEnum.REFRESH) await reread();
        },
        [gateway, kind, onGesture, onToggleFailed, reread, setList],
    );
    const list = useMemo(
        () => applyGroceryToggles(reading.list, toggles),
        [reading.list, toggles],
    );
    return { list, reread, setMissing };
}
