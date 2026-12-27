'use client';

import type {
    GroceryAisleSection,
    GroceryListProduct,
} from '@cocooning/couple-client-business-logic/groceries';
import { Card, cn } from '@cocooning/design-system';
import { useTranslation } from 'react-i18next';
import type { LongPressHandlers } from '@/shared/application/long-press/long-press-handlers';
import { GROCERIES_NAMESPACE } from '../../data/groceries-i18n-namespace';
import { GroceryProductRow } from './grocery-product-row';

type Props = {
    readonly aisle: GroceryAisleSection;
    readonly highlightedProductId: string | null;
    readonly pressHandlersOf: (productId: string) => LongPressHandlers;
    readonly onToggleFold: (aisle: GroceryAisleSection) => void;
    readonly onToggleProduct: (product: GroceryListProduct) => void;
};

// R3, R4: an aisle says what is to buy in it or « tout est là »; touching its title folds or unfolds it.
export function GroceryAisleCard(props: Props) {
    const { aisle } = props;
    const { t } = useTranslation(GROCERIES_NAMESPACE);
    const productsId = `grocery-aisle-${aisle.aisleId}`;
    return (
        <Card className="flex flex-col gap-1 px-3 py-2">
            <button
                type="button"
                aria-expanded={!aisle.folded}
                aria-controls={productsId}
                onClick={() => props.onToggleFold(aisle)}
                className="flex min-h-11 items-center justify-between gap-3 px-1 text-left"
            >
                <h2 className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                    {aisle.name}
                </h2>
                <span
                    className={cn(
                        'shrink-0 text-sm',
                        aisle.missingCount > 0
                            ? 'font-semibold text-primary'
                            : 'text-muted-foreground',
                    )}
                >
                    {aisle.missingCount > 0
                        ? t('list.toBuy', { count: aisle.missingCount })
                        : t('list.allThere')}
                </span>
            </button>
            {aisle.folded ? null : (
                <ul
                    id={productsId}
                    className="flex flex-col"
                >
                    {aisle.products.map((product) => (
                        <GroceryProductRow
                            key={product.productId}
                            product={product}
                            isHighlighted={
                                product.productId === props.highlightedProductId
                            }
                            pressHandlers={props.pressHandlersOf(
                                product.productId,
                            )}
                            onToggle={props.onToggleProduct}
                        />
                    ))}
                </ul>
            )}
        </Card>
    );
}
