'use client';

import {
    type GroceryListFilter,
    GroceryListFilterEnum,
} from '@cocooning/couple-client-business-logic/groceries';
import { cn } from '@cocooning/design-system';
import { useTranslation } from 'react-i18next';
import { GROCERIES_NAMESPACE } from '../../data/groceries-i18n-namespace';

type Props = {
    readonly current: GroceryListFilter;
    readonly onChoose: (filter: GroceryListFilter) => void;
};

// R3: « Tout » or « À acheter »; the chosen one is filled, not only coloured.
export function GroceryFilterSegment({ current, onChoose }: Props) {
    const { t } = useTranslation(GROCERIES_NAMESPACE);
    return (
        <div
            role="group"
            aria-label={t('list.filter.label')}
            className="grid grid-cols-2 gap-1 rounded-xl border border-border bg-card p-1"
        >
            {Object.values(GroceryListFilterEnum).map((filter) => (
                <button
                    key={filter}
                    type="button"
                    aria-pressed={filter === current}
                    onClick={() => onChoose(filter)}
                    className={cn(
                        'h-10 rounded-lg text-sm',
                        filter === current
                            ? 'bg-primary font-bold text-primary-foreground'
                            : 'font-medium text-foreground',
                    )}
                >
                    {t(`list.filter.${filter}`)}
                </button>
            ))}
        </div>
    );
}
