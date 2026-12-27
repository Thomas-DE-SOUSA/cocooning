'use client';

import { GroceryListKindEnum } from '@cocooning/couple-shared-kernel/enums';
import { useTranslation } from 'react-i18next';
import { GROCERIES_NAMESPACE } from '../../data/groceries-i18n-namespace';
import { groceryListScreenGateways as gateways } from '../../gateways';
import { useGroceryListScreen } from '../../hooks/use-grocery-list-screen';
import { useGroceryProductActions } from '../../hooks/use-grocery-product-actions';
import { useGrocerySheet } from '../../hooks/use-grocery-sheet';
import type { GroceryListScreen } from '../../view-models/grocery-list-page.view-model';
import { AddGroceryBar } from '../components/add-grocery-bar';
import { GroceryListHeader } from '../components/grocery-list-header';
import { GroceryListView } from '../views/grocery-list.view';
import { GroceryProductSheetsContainer } from './grocery-product-sheets.container';
import { GrocerySheetContainer } from './grocery-sheet.container';

type Props = { readonly screen: GroceryListScreen };

// R1 to R7, R10: a list by aisle, its live signal, the add sheet, and the actions of a product held down (decision
// 0085); « Chez moi » never shows the other's presence.
export function GroceryListContainer({ screen }: Props) {
    const { t } = useTranslation(GROCERIES_NAMESPACE);
    const view = useGroceryListScreen(gateways, screen);
    const sheet = useGrocerySheet();
    const product = useGroceryProductActions({
        list: view.list,
        catalog: gateways.catalog,
        kind: screen.kind,
        report: view.report,
        reread: view.reread,
    });
    const markMissing = (productId: string) =>
        void view.setMissing(productId, true);
    return (
        <>
            <GroceryListHeader
                kind={screen.kind}
                missingCount={view.presentation.missingCount}
                isPartnerHere={
                    screen.kind === GroceryListKindEnum.HOME &&
                    view.live.isPartnerHere
                }
                backHref={screen.backHref}
                aislesHref={screen.aislesHref}
            />
            <GroceryListView
                presentation={view.presentation}
                filter={view.filter}
                highlightedProductId={view.live.highlightedProductId}
                pressHandlersOf={product.pressHandlersOf}
                onFilter={view.setFilter}
                onToggleFold={view.toggleAisle}
                onToggleProduct={(product) =>
                    void view.setMissing(product.productId, !product.missing)
                }
            />
            <AddGroceryBar
                label={t('list.add')}
                onClick={sheet.open}
            />
            <GrocerySheetContainer
                kind={screen.kind}
                list={view.list}
                sheet={sheet}
                catalog={gateways.catalog}
                gestures={view.gestures}
                report={view.report}
                onMarkMissing={markMissing}
                onCatalogChanged={() => void view.reread()}
            />
            <GroceryProductSheetsContainer
                actions={product.actions}
                sheet={product.sheet}
                aisles={view.list.aisles}
                contextOf={product.contextOf}
                onEdit={product.edit}
            />
        </>
    );
}
