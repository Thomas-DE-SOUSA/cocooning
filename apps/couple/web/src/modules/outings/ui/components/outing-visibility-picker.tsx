'use client';

import { OutingVisibilityEnum } from '@cocooning/couple-shared-kernel/enums';
import { cn } from '@cocooning/design-system';
import { Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { OUTINGS_NAMESPACE } from '../../data/outings-i18n-namespace';
import type { OutingFormState } from '../../view-models/outing-form-state.view-model';

type Props = {
    readonly form: OutingFormState;
    // R2, R13: false on a shared date of the other, or on a date done.
    readonly canMakePrivate: boolean;
};

const LABEL_ID = 'outing-visibility-label';
const LOCKED_ID = 'outing-visibility-locked';

// R1, R2: « Pour nous deux » or « Rien que pour moi ».
export function OutingVisibilityPicker({ form, canMakePrivate }: Props) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    return (
        <div className="flex flex-col gap-1.5">
            <span
                id={LABEL_ID}
                className="sr-only"
            >
                {t('visibility.label')}
            </span>
            <Controller
                control={form.control}
                name="visibility"
                render={({ field }) => (
                    <div
                        role="radiogroup"
                        aria-labelledby={LABEL_ID}
                        aria-describedby={
                            canMakePrivate ? undefined : LOCKED_ID
                        }
                        className="grid h-12 grid-cols-2 gap-1 rounded-[14px] border border-border bg-card p-1"
                    >
                        {Object.values(OutingVisibilityEnum).map(
                            (visibility) => {
                                const isChecked = field.value === visibility;
                                const isLocked =
                                    visibility ===
                                        OutingVisibilityEnum.PRIVATE &&
                                    !canMakePrivate &&
                                    !isChecked;
                                return (
                                    <button
                                        key={visibility}
                                        type="button"
                                        role="radio"
                                        aria-checked={isChecked}
                                        disabled={isLocked}
                                        onClick={() =>
                                            field.onChange(visibility)
                                        }
                                        className={cn(
                                            'rounded-[10px] text-sm focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50',
                                            isChecked
                                                ? 'bg-primary font-bold text-primary-foreground'
                                                : 'text-foreground',
                                        )}
                                    >
                                        {t(`visibility.${visibility}`)}
                                    </button>
                                );
                            },
                        )}
                    </div>
                )}
            />
            {canMakePrivate ? null : (
                <p
                    id={LOCKED_ID}
                    className="text-[13px] text-muted-foreground"
                >
                    {t('sheet.privateLocked')}
                </p>
            )}
        </div>
    );
}
