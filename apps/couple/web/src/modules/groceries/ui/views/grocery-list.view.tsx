'use client';

import {
    type GroceryAisleSection,
    type GroceryListFilter,
    GroceryListFilterEnum,
    type GroceryListPresentation,
    type GroceryListProduct,
} from '@cocooning/couple-client-business-logic/groceries';
import { useTranslation } from 'react-i18next';
import type { LongPressHandlers } from '@/shared/application/long-press/long-press-handlers';
import { GROCERIES_NAMESPACE } from '../../data/groceries-i18n-namespace';
import { GroceryAisleCard } from '../components/grocery-aisle-card';
import { GroceryFilterSegment } from '../components/grocery-filter-segment';

type Props = {
    readonly presentation: GroceryListPresentation;
    readonly filter: GroceryListFilter;
    readonly highlightedProductId: string | null;
    readonly pressHandlersOf: (productId: string) => LongPressHandlers;
    readonly onFilter: (filter: GroceryListFilter) => void;
    readonly onToggleFold: (aisle: GroceryAisleSection) => void;
    readonly onToggleProduct: (product: GroceryListProduct) => void;
};

// R3: « Tout » or « À acheter », then the aisles in the order of the shop; « À acheter » with nothing missing says so.
export function GroceryListView(props: Props) {
    const { t } = useTranslation(GROCERIES_NAMESPACE);
    const isEmpty =
        props.filter === GroceryListFilterEnum.TO_BUY &&
        props.presentation.aisles.length === 0;
    return (
        <>
            <GroceryFilterSegment
                current={props.filter}
                onChoose={props.onFilter}
            />
            {isEmpty ? (
                <p className="mx-1 text-muted-foreground">
                    {t('list.nothingToBuy')}
                </p>
            ) : null}
            <div className="flex flex-col gap-3">
                {props.presentation.aisles.map((aisle) => (
                    <GroceryAisleCard
                        key={aisle.aisleId}
                        aisle={aisle}
                        highlightedProductId={props.highlightedProductId}
                        pressHandlersOf={props.pressHandlersOf}
                        onToggleFold={props.onToggleFold}
                        onToggleProduct={props.onToggleProduct}
                    />
                ))}
            </div>
        </>
    );
}
