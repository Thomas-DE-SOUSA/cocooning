'use client';

import type { WishLabelForm } from '@cocooning/couple-client-business-logic/wishlist';
import { LabelColorEnum } from '@cocooning/couple-shared-kernel/enums';
import { cn, FieldError } from '@cocooning/design-system';
import { Controller, type UseFormReturn } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { WISHLIST_NAMESPACE } from '../../data/wishlist-i18n-namespace';
import { TINT_DOT } from './wish-tint-classes';

const PALETTE = Object.values(LabelColorEnum);
const LEGEND_ID = 'wish-label-color-legend';
const ERROR_ID = 'wish-label-color-error';

// R6: the eight colours of the agenda labels, round swatches of 56 px named for screen readers; the chosen one has a ring.
export function WishLabelColorPicker({
    form,
}: {
    readonly form: UseFormReturn<WishLabelForm>;
}) {
    const { t } = useTranslation(WISHLIST_NAMESPACE);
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
