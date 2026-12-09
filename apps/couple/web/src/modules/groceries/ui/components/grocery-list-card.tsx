'use client';

import { GroceryListKindEnum } from '@cocooning/couple-shared-kernel/enums';
import { cn } from '@cocooning/design-system';
import { Lock } from 'lucide-react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { GROCERIES_NAMESPACE } from '../../data/groceries-i18n-namespace';
import type { GroceryListSummaryCard as Card } from '../../view-models/grocery-lists-screen.view-model';

type Props = { readonly card: Card };

// R1, R3: « Chez nous » (à nous deux) or my « Chez moi » (rien qu'à moi), and how many products to buy.
export function GroceryListCard({ card }: Props) {
    const { t } = useTranslation(GROCERIES_NAMESPACE);
    const isMine = card.kind === GroceryListKindEnum.MINE;
    return (
        <Link
            href={card.href}
            className="flex min-h-32 flex-col gap-1 rounded-2xl border border-border bg-card p-4 shadow-xs focus-visible:outline-2 focus-visible:outline-ring"
        >
            <span
                aria-hidden="true"
                className="text-2xl"
            >
                {t(`summary.${card.kind}.emoji`)}
            </span>
            <span className="font-display text-lg font-semibold">
                {t(`summary.${card.kind}.name`)}
            </span>
            <span
                className={cn(
                    'text-sm',
                    card.missingCount > 0
                        ? 'font-semibold text-primary'
                        : 'text-muted-foreground',
                )}
            >
                {card.missingCount > 0
                    ? t('summary.toBuy', { count: card.missingCount })
                    : t('summary.nothing')}
            </span>
            <span className="mt-auto inline-flex items-center gap-1 self-start rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground">
                {isMine ? (
                    <Lock
                        aria-hidden="true"
                        className="size-3"
                    />
                ) : null}
                {t(`summary.${card.kind}.badge`)}
            </span>
        </Link>
    );
}
