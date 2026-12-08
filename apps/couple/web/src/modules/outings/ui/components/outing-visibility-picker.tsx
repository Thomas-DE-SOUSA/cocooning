'use client';

import { OutingVisibilityEnum } from '@cocooning/couple-shared-kernel/enums';
import { Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { OUTINGS_NAMESPACE } from '../../data/outings-i18n-namespace';
import type { OutingFormState } from '../../view-models/outing-form-state.view-model';
import { VisibilitySegments } from './visibility-segments';

type Props = {
    readonly form: OutingFormState;
    // R2, R13: false on a shared date of the other, or on a date done.
    readonly canMakePrivate: boolean;
};

const LABEL_ID = 'outing-visibility-label';
const LOCKED_ID = 'outing-visibility-locked';
const ORDER = Object.values(OutingVisibilityEnum);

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
                    <VisibilitySegments
                        value={field.value ?? null}
                        order={ORDER}
                        labelledBy={LABEL_ID}
                        describedBy={canMakePrivate ? null : LOCKED_ID}
                        lockedChoice={
                            canMakePrivate ? null : OutingVisibilityEnum.PRIVATE
                        }
                        onChoose={field.onChange}
                    />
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
