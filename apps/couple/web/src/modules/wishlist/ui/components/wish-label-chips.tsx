'use client';

import { cn } from '@cocooning/design-system';
import { Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { WISHLIST_NAMESPACE } from '../../data/wishlist-i18n-namespace';
import type { WishFormState } from '../../view-models/wish-form-state.view-model';
import type { WishLabelItem } from '../../view-models/wish-label.view-model';
import { TINT_BORDER, TINT_DOT } from './wish-tint-classes';

type Props = {
    readonly form: WishFormState;
    readonly labels: readonly WishLabelItem[];
    readonly onNewLabel: () => void;
};

const LEGEND_ID = 'wish-label-legend';
const CHIP =
    'inline-flex h-11 items-center gap-1.5 rounded-full px-3 text-sm focus-visible:outline-2 focus-visible:outline-ring';

// R6: one label or none; tapping the chosen chip again leaves the wish without a label. « + Nouvelle » opens the sheet
// of a new label above this one (decision 0057).
export function WishLabelChips({ form, labels, onNewLabel }: Props) {
    const { t } = useTranslation(WISHLIST_NAMESPACE);
    return (
        <fieldset className="flex flex-col gap-1.5">
            <legend
                id={LEGEND_ID}
                className="pb-1.5 text-sm font-semibold text-muted-foreground"
            >
                {t('form.label.legend')}
            </legend>
            <Controller
                control={form.control}
                name="labelId"
                render={({ field }) => (
                    <div
                        role="radiogroup"
                        aria-labelledby={LEGEND_ID}
                        className="flex flex-wrap gap-1.5"
                    >
                        {labels.map((label) => {
                            const isChecked = field.value === label.wishLabelId;
                            return (
                                <button
                                    key={label.wishLabelId}
                                    type="button"
                                    role="radio"
                                    aria-checked={isChecked}
                                    onClick={() =>
                                        field.onChange(
                                            isChecked
                                                ? null
                                                : label.wishLabelId,
                                        )
                                    }
                                    className={cn(
                                        CHIP,
                                        isChecked
                                            ? cn(
                                                  'border-2 bg-secondary font-bold',
                                                  TINT_BORDER[label.color],
                                              )
                                            : 'border border-border bg-background font-medium',
                                    )}
                                >
                                    <span
                                        aria-hidden
                                        className={cn(
                                            'size-2 rounded-full',
                                            TINT_DOT[label.color],
                                        )}
                                    />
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
        </fieldset>
    );
}
