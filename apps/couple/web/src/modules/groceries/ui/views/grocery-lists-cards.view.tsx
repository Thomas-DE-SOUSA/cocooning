'use client';

import { useTranslation } from 'react-i18next';
import { GROCERIES_NAMESPACE } from '../../data/groceries-i18n-namespace';
import type { GroceryListSummaryCard as Card } from '../../view-models/grocery-lists-screen.view-model';
import { GroceryListCard } from '../components/grocery-list-card';

type Props = { readonly cards: readonly Card[] };

// Decision 0077: « Courses » at the top of the Lists tab, the two lists side by side.
export function GroceryListsCardsView({ cards }: Props) {
    const { t } = useTranslation(GROCERIES_NAMESPACE);
    return (
        <section
            aria-labelledby="grocery-lists-title"
            className="flex flex-col gap-2"
        >
            <h2
                id="grocery-lists-title"
                className="mx-1 text-xs font-bold tracking-wider text-muted-foreground uppercase"
            >
                {t('summary.title')}
            </h2>
            <div className="grid grid-cols-2 gap-3">
                {cards.map((card) => (
                    <GroceryListCard
                        key={card.kind}
                        card={card}
                    />
                ))}
            </div>
        </section>
    );
}
