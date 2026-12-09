'use client';

import type { GrocerySuggestion } from '@cocooning/couple-client-business-logic/groceries';
import { Button } from '@cocooning/design-system';
import { useTranslation } from 'react-i18next';
import { GROCERIES_NAMESPACE } from '../../data/groceries-i18n-namespace';

type Props = {
    readonly suggestion: GrocerySuggestion;
    readonly onMarkMissing: (productId: string) => void;
};

// R6: a product of the couple: « Il manque » when we have it, « Dans la liste » when it is already to buy.
export function GrocerySuggestionRow({ suggestion, onMarkMissing }: Props) {
    const { t } = useTranslation(GROCERIES_NAMESPACE);
    return (
        <li className="flex min-h-14 items-center gap-3 border-b border-border py-2 last:border-b-0">
            <span className="flex min-w-0 flex-1 flex-col">
                <span className="font-semibold break-words">
                    {suggestion.name}
                </span>
                <span className="text-sm text-muted-foreground">
                    {t(
                        suggestion.missing
                            ? 'add.alreadyMissing'
                            : 'add.weHaveIt',
                        {
                            aisle: suggestion.aisleName,
                        },
                    )}
                </span>
            </span>
            {suggestion.missing ? (
                <span className="shrink-0 text-sm font-semibold text-muted-foreground">
                    {t('add.inList')}
                </span>
            ) : (
                <Button
                    className="shrink-0 px-3"
                    onClick={() => onMarkMissing(suggestion.productId)}
                >
                    {t('add.markMissing')}
                </Button>
            )}
        </li>
    );
}
