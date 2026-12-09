'use client';

import type { GroceryAisleEntry } from '@cocooning/couple-client-business-logic/groceries';
import { Button } from '@cocooning/design-system';
import { Pencil, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { GROCERIES_NAMESPACE } from '../../data/groceries-i18n-namespace';

type Props = {
    readonly aisle: GroceryAisleEntry;
    readonly onOpenProduct: (
        product: GroceryAisleEntry['products'][number],
    ) => void;
    readonly onAddProduct: () => void;
    readonly onRename: () => void;
};

// R7, R8: an opened aisle: its products as chips (a touch opens the product), « ＋ Produit », and « Renommer ».
export function GroceryAisleProducts(props: Props) {
    const { t } = useTranslation(GROCERIES_NAMESPACE);
    return (
        <div className="flex flex-col gap-3 pb-3 pl-11">
            {props.aisle.products.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                    {t('aisles.empty')}
                </p>
            ) : null}
            <div className="flex flex-wrap gap-2">
                {props.aisle.products.map((product) => (
                    <button
                        key={product.productId}
                        type="button"
                        onClick={() => props.onOpenProduct(product)}
                        className="inline-flex min-h-10 items-center rounded-full border border-border bg-background px-3.5 text-sm"
                    >
                        {product.name}
                    </button>
                ))}
                <button
                    type="button"
                    onClick={props.onAddProduct}
                    className="inline-flex min-h-10 items-center gap-1 rounded-full border border-dashed border-primary/60 px-3.5 text-sm text-primary"
                >
                    <Plus
                        aria-hidden="true"
                        className="size-4"
                    />
                    {t('aisles.addProduct')}
                </button>
            </div>
            <Button
                variant="ghost"
                className="self-start px-2 text-primary"
                onClick={props.onRename}
            >
                <Pencil
                    aria-hidden="true"
                    className="size-4"
                />
                {t('aisles.rename')}
            </Button>
        </div>
    );
}
