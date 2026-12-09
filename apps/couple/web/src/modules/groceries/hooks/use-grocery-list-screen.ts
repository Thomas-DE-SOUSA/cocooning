import {
    type GroceryListFilter,
    GroceryListFilterEnum,
    type GroceryRefusal,
    presentGroceryList,
} from '@cocooning/couple-client-business-logic/groceries';
import { useCallback, useMemo, useState } from 'react';
import { useRefreshOnReturn } from '@/shared/application/refresh/use-refresh-on-return';
import { GroceryCommandEnum } from '../view-models/grocery-command.view-model';
import type { GroceryListScreen } from '../view-models/grocery-list-page.view-model';
import type { GroceryListScreenGateways } from '../view-models/grocery-list-screen.view-model';
import { useGroceryAisleFolds } from './use-grocery-aisle-folds';
import { useGroceryFailure } from './use-grocery-failure';
import { useGroceryGestures } from './use-grocery-gestures';
import { useGroceryList } from './use-grocery-list';
import { useGroceryLive } from './use-grocery-live';

// Composition hook of a grocery list: the list and its optimistic rows, its live signal, the folds kept on this phone,
// « Tout » or « À acheter », and the presentation by aisle (R2 to R4, R10). The list is read again, without
// reloading the page, at each signal and when the PWA comes back to the foreground (decision 0036).
export function useGroceryListScreen(
    gateways: GroceryListScreenGateways,
    screen: GroceryListScreen,
) {
    const { kind } = screen;
    const gestures = useGroceryGestures();
    const report = useGroceryFailure();
    const onToggleFailed = useCallback(
        (missing: boolean, error: GroceryRefusal) =>
            report(
                missing
                    ? GroceryCommandEnum.MARK_MISSING
                    : GroceryCommandEnum.UNMARK_MISSING,
                error,
                null,
            ),
        [report],
    );
    const { list, reread, setMissing } = useGroceryList({
        gateway: gateways.list,
        kind,
        initial: screen.list,
        onGesture: gestures.remember,
        onToggleFailed,
    });
    useRefreshOnReturn(reread);
    const live = useGroceryLive({
        watch: gateways.watch,
        kind,
        gestures,
        onChanged: reread,
    });
    const folds = useGroceryAisleFolds(gateways.folds, kind);
    const [filter, setFilter] = useState<GroceryListFilter>(
        GroceryListFilterEnum.ALL,
    );
    const presentation = useMemo(
        () => presentGroceryList(list, filter, folds.folds),
        [list, filter, folds.folds],
    );
    return {
        list,
        presentation,
        filter,
        setFilter,
        toggleAisle: folds.toggle,
        setMissing,
        reread,
        live,
        gestures,
        report,
    };
}
