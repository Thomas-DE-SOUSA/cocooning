'use client';

import type { OutingFilterChoice } from '@cocooning/couple-client-business-logic/outings';
import { OutingFilterGroupEnum } from '@cocooning/couple-client-business-logic/outings';
import type { OutingLabelResponse } from '@cocooning/couple-contract/outings';
import { cn } from '@cocooning/design-system';
import { ListFilter, LocateFixed, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { OUTINGS_NAMESPACE } from '../../data/outings-i18n-namespace';
import { filterChoiceKey, filterChoiceWords } from './filter-choice-words';
import { LabelDot } from './label-dot';

type Props = {
    readonly chips: readonly OutingFilterChoice[];
    readonly labels: readonly OutingLabelResponse[];
    readonly onOpenFilters: () => void;
    readonly onRemove: (choice: OutingFilterChoice) => void;
    // R16: « Autour de moi » sorts the list while its chip shows; removing it gives the usual order back.
    readonly isAroundMe: boolean;
    readonly onStopAroundMe: () => void;
};

// The 32 px chips reach a 44 px touch target through after: and the py-1.5 of their row (decision 0063).
const CHIP =
    'relative inline-flex h-8 flex-none items-center gap-1.5 rounded-lg text-[13px] font-semibold after:absolute after:inset-x-0 after:-inset-y-1.5 focus-visible:outline-2 focus-visible:outline-ring';

const labelOf = (
    choice: OutingFilterChoice,
    labels: readonly OutingLabelResponse[],
) =>
    choice.group === OutingFilterGroupEnum.LABEL
        ? (labels.find(
              ({ outingLabelId }) => outingLabelId === choice.labelId,
          ) ?? null)
        : null;

const REMOVABLE_CHIP = cn(
    CHIP,
    'border border-input bg-card pr-2.5 pl-3 text-foreground',
);

// R11, R16: one « Filtres » button, « Autour de moi », then each chosen filter in a chip removed with one touch.
export function OutingFilterBar({
    chips,
    labels,
    onOpenFilters,
    onRemove,
    isAroundMe,
    onStopAroundMe,
}: Props) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    const isFiltered = chips.length > 0;
    return (
        <div className="-mx-5 flex items-center gap-2 overflow-x-auto px-5 py-1.5 [scrollbar-width:none]">
            <button
                type="button"
                onClick={onOpenFilters}
                className={cn(
                    CHIP,
                    'px-3',
                    isFiltered
                        ? 'bg-primary text-primary-foreground'
                        : 'border border-dashed border-input text-foreground',
                )}
            >
                <ListFilter
                    aria-hidden
                    className="size-4"
                />
                {isFiltered
                    ? t('filters.buttonCount', { count: chips.length })
                    : t('filters.button')}
            </button>
            {isAroundMe ? (
                <button
                    type="button"
                    aria-label={t('aroundMe.remove')}
                    onClick={onStopAroundMe}
                    className={REMOVABLE_CHIP}
                >
                    <LocateFixed
                        aria-hidden
                        className="size-3.5"
                    />
                    {t('aroundMe.chip')}
                    <X
                        aria-hidden
                        className="size-3.5"
                    />
                </button>
            ) : null}
            {chips.map((choice) => {
                const name = filterChoiceWords(t, choice, labels);
                const label = labelOf(choice, labels);
                return (
                    <button
                        key={filterChoiceKey(choice)}
                        type="button"
                        aria-label={t('filters.remove', { name })}
                        onClick={() => onRemove(choice)}
                        className={REMOVABLE_CHIP}
                    >
                        {label === null ? null : <LabelDot label={label} />}
                        {name}
                        <X
                            aria-hidden
                            className="size-3.5"
                        />
                    </button>
                );
            })}
        </div>
    );
}
