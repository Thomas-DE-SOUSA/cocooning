'use client';

import type { OutingLabelResponse } from '@cocooning/couple-contract/outings';
import { cn, FieldError } from '@cocooning/design-system';
import { Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { OUTINGS_NAMESPACE } from '../../data/outings-i18n-namespace';
import type { OutingFormState } from '../../view-models/outing-form-state.view-model';
import { LabelDot } from './label-dot';

type Props = {
    readonly form: OutingFormState;
    readonly labels: readonly OutingLabelResponse[];
    readonly onNewLabel: () => void;
};

const LEGEND_ID = 'outing-label-legend';
const ERROR_ID = 'outing-label-error';
const CHIP =
    'inline-flex h-11 items-center gap-1.5 rounded-[10px] px-3 text-sm focus-visible:outline-2 focus-visible:outline-ring';

// R3, R7: one label, required; « + Nouvelle » opens the sheet of a new label above this one (decision 0057).
export function OutingLabelChips({ form, labels, onNewLabel }: Props) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    return (
        <fieldset className="flex flex-col gap-1.5">
            <legend
                id={LEGEND_ID}
                className="pb-1.5 text-sm font-bold"
            >
                {t('form.label.legend')}{' '}
                <span
                    aria-hidden
                    className="text-destructive"
                >
                    *
                </span>
            </legend>
            <Controller
                control={form.control}
                name="labelId"
                render={({ field }) => (
                    <div
                        role="radiogroup"
                        aria-labelledby={LEGEND_ID}
                        aria-describedby={ERROR_ID}
                        aria-required
                        className="flex flex-wrap gap-2"
                    >
                        {labels.map((label) => {
                            const isChecked =
                                field.value === label.outingLabelId;
                            return (
                                <button
                                    key={label.outingLabelId}
                                    type="button"
                                    role="radio"
                                    aria-checked={isChecked}
                                    onClick={() =>
                                        field.onChange(label.outingLabelId)
                                    }
                                    className={cn(
                                        CHIP,
                                        isChecked
                                            ? 'bg-foreground font-semibold text-background'
                                            : 'border border-input font-medium',
                                    )}
                                >
                                    <LabelDot label={label} />
                                    {label.name}
                                </button>
                            );
                        })}
                        <button
                            type="button"
                            onClick={onNewLabel}
                            className={cn(
                                CHIP,
                                'border border-dashed border-input font-semibold text-primary',
                            )}
                        >
                            {t('form.label.new')}
                        </button>
                    </div>
                )}
            />
            <FieldError id={ERROR_ID}>
                {form.formState.errors.labelId?.message}
            </FieldError>
        </fieldset>
    );
}
