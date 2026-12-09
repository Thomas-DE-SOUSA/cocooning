import {
    moveGroceryAisle,
    presentGroceryAisles,
} from '@cocooning/couple-client-business-logic/groceries';
import { useCallback, useMemo, useState } from 'react';
import { useRefreshOnReturn } from '@/shared/application/refresh/use-refresh-on-return';
import type { GroceryCatalogGateway } from '../gateways/ports/grocery-catalog.gateway';
import type { GroceryListGateway } from '../gateways/ports/grocery-list.gateway';
import { orderGroceryAisles } from '../presenters/aisle-order.presenter';
import { GroceryCommandEnum } from '../view-models/grocery-command.view-model';
import type { GroceryListScreen } from '../view-models/grocery-list-page.view-model';
import { useGroceryCommandRunner } from './use-grocery-command-runner';
import { useGroceryFailure } from './use-grocery-failure';
import { useGroceryListReading } from './use-grocery-list-reading';

type Gateways = {
    readonly list: GroceryListGateway;
    readonly catalog: GroceryCatalogGateway;
};

// Composition hook of « Rayons » (R7, R8): the aisles and their products read from the list (R5), one command at a time,
// the list read again after each one. A dropped aisle takes its new place at once; a refused order comes back.
export function useGroceryAislesScreen(
    gateways: Gateways,
    screen: GroceryListScreen,
) {
    const { list, reread } = useGroceryListReading(
        gateways.list,
        screen.kind,
        screen.list,
    );
    useRefreshOnReturn(reread);
    const report = useGroceryFailure();
    const runner = useGroceryCommandRunner();
    const [order, setOrder] = useState<readonly string[] | null>(null);
    const [expandedAisleId, setExpandedAisleId] = useState<string | null>(null);
    const aisles = useMemo(
        () => orderGroceryAisles(presentGroceryAisles(list), order),
        [list, order],
    );
    const { run } = runner;
    const reorder = useCallback(
        async (aisleId: string, toIndex: number) => {
            const ids = aisles.map((aisle) => aisle.aisleId);
            const next = moveGroceryAisle(ids, aisleId, toIndex);
            if (next.join() === ids.join()) return;
            setOrder(next);
            const result = await run(GroceryCommandEnum.REORDER_AISLES, () =>
                gateways.catalog.reorderAisles(next),
            );
            if (!result.success) {
                report(GroceryCommandEnum.REORDER_AISLES, result.error, null);
            }
            await reread();
            setOrder(null);
        },
        [aisles, gateways.catalog, run, report, reread],
    );
    return {
        aisles,
        reorder,
        reread,
        report,
        runner,
        expandedAisleId,
        toggleExpanded: (aisleId: string) =>
            setExpandedAisleId((current) =>
                current === aisleId ? null : aisleId,
            ),
    };
}
