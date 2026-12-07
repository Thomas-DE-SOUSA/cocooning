'use client';

import { LabelColorEnum } from '@cocooning/couple-shared-kernel/enums';
import { cn, FieldError } from '@cocooning/design-system';
import { Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { OUTINGS_NAMESPACE } from '../../data/outings-i18n-namespace';
import type { OutingLabelFormState } from '../../view-models/outing-form-state.view-model';
import { TINT_DOT } from './label-tint-classes';

const PALETTE = Object.values(LabelColorEnum);
const LEGEND_ID = 'outing-label-color-legend';
const ERROR_ID = 'outing-label-color-error';

// R7: the eight colours of the agenda labels, round swatches of 56 px named for screen readers; the chosen one has a ring.
export function LabelColorPicker({
    form,
}: {
    readonly form: OutingLabelFormState;
}) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    return (
        <fieldset className="flex flex-col gap-2">
            <legend
                id={LEGEND_ID}
                className="pb-2 text-sm font-medium"
            >
                {t('form.labelColor.label')}
            </legend>
            <Controller
                control={form.control}
                name="color"
                render={({ field }) => (
                    <div
                        role="radiogroup"
                        aria-labelledby={LEGEND_ID}
                        aria-describedby={ERROR_ID}
                        className="grid grid-cols-[repeat(4,3.5rem)] justify-between gap-y-3.5"
                    >
                        {PALETTE.map((color) => (
                            <button
                                key={color}
                                type="button"
                                role="radio"
                                aria-checked={field.value === color}
                                aria-label={t(`colors.${color}`)}
                                onClick={() => field.onChange(color)}
                                className={cn(
                                    'size-14 rounded-full ring-offset-3 ring-offset-card focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-ring',
                                    TINT_DOT[color],
                                    field.value === color
                                        ? 'ring-3 ring-foreground'
                                        : null,
                                )}
                            />
                        ))}
                    </div>
                )}
            />
            <FieldError id={ERROR_ID}>
                {form.formState.errors.color?.message}
            </FieldError>
        </fieldset>
    );
}
