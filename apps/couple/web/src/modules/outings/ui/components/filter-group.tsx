'use client';

import type { OutingFilterChoice } from '@cocooning/couple-client-business-logic/outings';
import { cn } from '@cocooning/design-system';
import type { ReactNode } from 'react';
import type { OutingFilterOption } from '../../view-models/outing-filter-sheet.view-model';
import { filterChoiceKey } from './filter-choice-words';

type WordedOption = OutingFilterOption & { readonly words: string };

type Props = {
    readonly title: string;
    readonly options: readonly WordedOption[];
    readonly onToggle: (choice: OutingFilterChoice) => void;
    // A button after the options, as « Autres… » or « Modifier les étiquettes », then the options that follow it.
    readonly trailing?: ReactNode;
    readonly lastOptions?: readonly WordedOption[];
};

const OPTION =
    'relative inline-flex h-9 items-center rounded-[10px] border px-3 text-sm after:absolute after:inset-x-0 after:-inset-y-1 focus-visible:outline-2 focus-visible:outline-ring';

// R11: one group of the Filtres sheet; an option chosen is filled in the accent, touched again it is removed.
export function FilterGroup({
    title,
    options,
    onToggle,
    trailing,
    lastOptions = [],
}: Props) {
    const optionButton = (option: WordedOption) => (
        <button
            key={filterChoiceKey(option.choice)}
            type="button"
            aria-pressed={option.isChosen}
            onClick={() => onToggle(option.choice)}
            className={cn(
                OPTION,
                option.isChosen
                    ? 'border-primary bg-primary font-semibold text-primary-foreground'
                    : 'border-input bg-card text-foreground',
            )}
        >
            {option.words}
        </button>
    );
    return (
        <fieldset className="flex flex-col gap-2">
            <legend className="pb-2 text-sm font-bold">{title}</legend>
            <div className="flex flex-wrap gap-2">
                {options.map(optionButton)}
                {trailing}
                {lastOptions.map(optionButton)}
            </div>
        </fieldset>
    );
}
