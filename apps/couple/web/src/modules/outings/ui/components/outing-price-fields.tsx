'use client';

import { OUTING_PRICE_RANGE_SIGNS } from '@cocooning/couple-client-business-logic/outings';
import { OutingPriceRangeEnum } from '@cocooning/couple-shared-kernel/enums';
import { cn, FieldError, Input } from '@cocooning/design-system';
import { Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { OUTINGS_NAMESPACE } from '../../data/outings-i18n-namespace';
import type { OutingFormState } from '../../view-models/outing-form-state.view-model';

const LEGEND_ID = 'outing-price-legend';
const HINT_ID = 'outing-price-hint';
const FIXED_PRICE_ID = 'outing-fixed-price';
const FIXED_PRICE_ERROR_ID = 'outing-fixed-price-error';
const RANGES = Object.values(OutingPriceRangeEnum);

// R4: the range €, €€ or €€€ for the filters (touched again, none), beside an optional fixed price per person.
export function OutingPriceFields({
    form,
}: {
    readonly form: OutingFormState;
}) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    const error = form.formState.errors.fixedPrice?.message ?? null;
    return (
        <fieldset
            aria-describedby={HINT_ID}
            className="flex flex-col gap-1.5"
        >
            <legend
                id={LEGEND_ID}
                className="pb-1.5 text-sm font-bold"
            >
                {t('form.priceRange.legend')}
            </legend>
            <div className="flex items-center gap-2.5">
                <Controller
                    control={form.control}
                    name="priceRange"
                    render={({ field }) => (
                        <div
                            role="radiogroup"
                            aria-labelledby={LEGEND_ID}
                            className="grid h-12 flex-[1.3] grid-cols-3 gap-0.75 rounded-lg border border-input bg-card p-0.75"
                        >
                            {RANGES.map((range) => {
                                const isChecked = field.value === range;
                                return (
                                    <button
                                        key={range}
                                        type="button"
                                        role="radio"
                                        aria-checked={isChecked}
                                        onClick={() =>
                                            field.onChange(
                                                isChecked ? null : range,
                                            )
                                        }
                                        className={cn(
                                            'rounded-[9px] text-sm focus-visible:outline-2 focus-visible:outline-ring',
                                            isChecked
                                                ? 'bg-primary font-bold text-primary-foreground'
                                                : 'text-foreground',
                                        )}
                                    >
                                        {OUTING_PRICE_RANGE_SIGNS[range]}
                                    </button>
                                );
                            })}
                        </div>
                    )}
                />
                <Input
                    id={FIXED_PRICE_ID}
                    inputMode="decimal"
                    autoComplete="off"
                    aria-label={t('form.fixedPrice.label')}
                    placeholder={t('form.fixedPrice.placeholder')}
                    aria-invalid={error !== null}
                    aria-describedby={FIXED_PRICE_ERROR_ID}
                    className="h-12 min-w-0 flex-1"
                    {...form.register('fixedPrice')}
                />
            </div>
            <p
                id={HINT_ID}
                className="text-[13px] text-muted-foreground"
            >
                {t('sheet.priceHint')}
            </p>
            <FieldError id={FIXED_PRICE_ERROR_ID}>{error}</FieldError>
        </fieldset>
    );
}
