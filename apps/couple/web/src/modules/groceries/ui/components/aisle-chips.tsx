'use client';

import { cn, FieldError } from '@cocooning/design-system';
import { Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { GROCERIES_NAMESPACE } from '../../data/groceries-i18n-namespace';
import type {
    GroceryAisleOption,
    NewGroceryAisleSlot,
} from '../../view-models/grocery-aisle-choice.view-model';
import { NewAisleField } from './new-aisle-field';

type Props = {
    readonly aisles: readonly GroceryAisleOption[];
    readonly selectedAisleId: string;
    readonly error: string | null;
    readonly newAisle: NewGroceryAisleSlot | null;
    readonly onSelect: (aisleId: string) => void;
};

const CHIP =
    'inline-flex min-h-10 items-center gap-1 rounded-full px-3.5 text-sm';

// R6, R7: the aisle of a product, one chip per aisle of the couple (the chosen one filled in the accent), then the
// dashed « ＋ Nouveau rayon » when the sheet allows it.
export function AisleChips(props: Props) {
    const { t } = useTranslation(GROCERIES_NAMESPACE);
    return (
        <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-semibold">
                {t('newProduct.aisle')}
            </legend>
            <div className="flex flex-wrap gap-2">
                {props.aisles.map((aisle) => (
                    <button
                        key={aisle.aisleId}
                        type="button"
                        aria-pressed={aisle.aisleId === props.selectedAisleId}
                        onClick={() => props.onSelect(aisle.aisleId)}
                        className={cn(
                            CHIP,
                            aisle.aisleId === props.selectedAisleId
                                ? 'bg-primary font-semibold text-primary-foreground'
                                : 'border border-border bg-card',
                        )}
                    >
                        {aisle.name}
                    </button>
                ))}
                {props.newAisle === null || props.newAisle.isOpen ? null : (
                    <button
                        type="button"
                        onClick={props.newAisle.onOpen}
                        className={cn(
                            CHIP,
                            'border border-dashed border-primary/60 text-primary',
                        )}
                    >
                        <Plus
                            aria-hidden="true"
                            className="size-4"
                        />
                        {t('newAisle.chip')}
                    </button>
                )}
            </div>
            {props.newAisle?.isOpen ? (
                <NewAisleField slot={props.newAisle} />
            ) : null}
            <FieldError>{props.error}</FieldError>
        </fieldset>
    );
}
