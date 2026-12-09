'use client';

import { Button } from '@cocooning/design-system';
import { useTranslation } from 'react-i18next';
import { GROCERIES_NAMESPACE } from '../../data/groceries-i18n-namespace';
import type { TakenGroceryProduct } from '../../view-models/grocery-list-screen.view-model';

type Props = {
    readonly taken: TakenGroceryProduct;
    readonly onUse: (productId: string) => void;
};

// R6: two products of the couple never share a name; the existing one is offered instead.
export function TakenProductNotice({ taken, onUse }: Props) {
    const { t } = useTranslation(GROCERIES_NAMESPACE);
    return (
        <div
            role="alert"
            className="flex flex-col gap-2 rounded-xl bg-primary/10 p-3"
        >
            <p className="text-sm">
                {t('newProduct.taken', { name: taken.name })}
            </p>
            <Button
                variant="outline"
                className="self-start"
                onClick={() => onUse(taken.productId)}
            >
                {t('newProduct.useTaken')}
            </Button>
        </div>
    );
}
