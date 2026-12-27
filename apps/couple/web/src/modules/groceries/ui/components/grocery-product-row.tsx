'use client';

import type { GroceryListProduct } from '@cocooning/couple-client-business-logic/groceries';
import { cn } from '@cocooning/design-system';
import { useTranslation } from 'react-i18next';
import type { LongPressHandlers } from '@/shared/application/long-press/long-press-handlers';
import { GROCERIES_NAMESPACE } from '../../data/groceries-i18n-namespace';
import { GroceryCheckCircle } from './grocery-check-circle';

type Props = {
    readonly product: GroceryListProduct;
    readonly isHighlighted: boolean;
    readonly pressHandlers: LongPressHandlers;
    readonly onToggle: (product: GroceryListProduct) => void;
};

// R2: a touch turns « il manque » into « on l'a » and back; the product never leaves the list. R10: the row the other
// just changed is softly highlighted, with « Toi, à l'instant » in the partner's colour. Held down, it opens its
// actions (R7, decision 0085).
export function GroceryProductRow({
    product,
    isHighlighted,
    pressHandlers,
    onToggle,
}: Props) {
    const { t } = useTranslation(GROCERIES_NAMESPACE);
    return (
        <li>
            <button
                type="button"
                aria-pressed={!product.missing}
                aria-label={t(
                    product.missing
                        ? 'list.product.missing'
                        : 'list.product.have',
                    { name: product.name },
                )}
                {...pressHandlers}
                onClick={() => onToggle(product)}
                className={cn(
                    'flex min-h-12 w-full items-center gap-3 rounded-xl px-2 text-left transition-colors select-none [-webkit-touch-callout:none] focus-visible:outline-2 focus-visible:outline-ring',
                    isHighlighted && 'bg-primary/10',
                )}
            >
                <GroceryCheckCircle missing={product.missing} />
                <span
                    className={cn(
                        'min-w-0 flex-1 break-words',
                        product.missing
                            ? 'font-semibold text-foreground'
                            : 'text-muted-foreground line-through',
                    )}
                >
                    {product.name}
                </span>
                {isHighlighted ? (
                    <span className="shrink-0 text-xs font-semibold text-label-sage">
                        {t('list.justNow')}
                    </span>
                ) : null}
            </button>
        </li>
    );
}
