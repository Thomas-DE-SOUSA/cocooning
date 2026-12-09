'use client';

import { useDrawerTarget } from '@/shared/application/drawer-target/use-drawer-target';
import { groceryListScreenGateways as gateways } from '../../gateways';
import { useAisleDrag } from '../../hooks/use-aisle-drag';
import { useGroceryAislesScreen } from '../../hooks/use-grocery-aisles-screen';
import { orderGroceryAisles } from '../../presenters/aisle-order.presenter';
import {
    type GroceryAisleSheetTarget,
    type GroceryProductSheetTarget,
    GroceryProductSheetModeEnum as Mode,
} from '../../view-models/grocery-aisles-screen.view-model';
import type { GroceryListScreen } from '../../view-models/grocery-list-page.view-model';
import { GroceryAislesView } from '../views/grocery-aisles.view';
import { GroceryAislesSheetsContainer } from './grocery-aisles-sheets.container';

type Props = { readonly screen: GroceryListScreen };

// R7, R8: « Rayons » and its sheets; after each command the sheet closes and the list is read again.
export function GroceryAislesContainer({ screen }: Props) {
    const view = useGroceryAislesScreen(gateways, screen);
    const drag = useAisleDrag({
        aisleIds: view.aisles.map(({ aisleId }) => aisleId),
        onDrop: (aisleId, toIndex) => void view.reorder(aisleId, toIndex),
    });
    const product = useDrawerTarget<GroceryProductSheetTarget>();
    const aisle = useDrawerTarget<GroceryAisleSheetTarget>();
    return (
        <>
            <GroceryAislesView
                listHref={screen.listHref}
                aisles={orderGroceryAisles(view.aisles, drag.order)}
                expandedAisleId={view.expandedAisleId}
                draggedAisleId={drag.draggedAisleId}
                rowRef={drag.rowRef}
                handleProps={drag.handleProps}
                onToggle={view.toggleExpanded}
                onOpenProduct={(entry, item) =>
                    product.open({
                        mode: Mode.EDIT,
                        productId: item.productId,
                        name: item.name,
                        aisleId: entry.aisleId,
                    })
                }
                onAddProduct={(aisleId) =>
                    product.open({ mode: Mode.CREATE, aisleId })
                }
                onRename={({ aisleId, name }) =>
                    aisle.open({ mode: Mode.EDIT, aisleId, name })
                }
                onNewAisle={() => aisle.open({ mode: Mode.CREATE })}
            />
            <GroceryAislesSheetsContainer
                product={product}
                aisle={aisle}
                aisles={view.aisles}
                contextOf={(close) => ({
                    catalog: gateways.catalog,
                    kind: screen.kind,
                    run: view.runner.run,
                    pending: view.runner.pending,
                    report: view.report,
                    onDone: () => {
                        close();
                        void view.reread();
                    },
                })}
            />
        </>
    );
}
