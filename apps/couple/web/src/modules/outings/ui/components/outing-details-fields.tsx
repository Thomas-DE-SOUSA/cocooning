'use client';

import { Field, FieldError, Label, Textarea } from '@cocooning/design-system';
import { useTranslation } from 'react-i18next';
import { OUTINGS_NAMESPACE } from '../../data/outings-i18n-namespace';
import type { OutingFormState } from '../../view-models/outing-form-state.view-model';
import { OutingPriceFields } from './outing-price-fields';
import { OutingTextField } from './outing-text-field';

type Props = {
    readonly form: OutingFormState;
    readonly hasCuisine: boolean;
};

const NOTE_ID = 'outing-note';
const NOTE_ERROR_ID = 'outing-note-error';

// R3 to R5: the name, required, then the address, the price, the cuisine of a restaurant and a note, all optional.
export function OutingDetailsFields({ form, hasCuisine }: Props) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    const { errors } = form.formState;
    return (
        <>
            <OutingTextField
                id="outing-name"
                label={t('form.name.label')}
                error={errors.name?.message ?? null}
                enterKeyHint="next"
                {...form.register('name')}
            />
            <OutingTextField
                id="outing-address"
                label={t('form.address.label')}
                error={errors.address?.message ?? null}
                enterKeyHint="next"
                {...form.register('address')}
            />
            <OutingPriceFields form={form} />
            {hasCuisine ? (
                <OutingTextField
                    id="outing-cuisine"
                    label={t('form.cuisine.label')}
                    placeholder={t('form.cuisine.placeholder')}
                    error={errors.cuisine?.message ?? null}
                    {...form.register('cuisine')}
                />
            ) : null}
            <Field className="gap-1.5">
                <Label
                    htmlFor={NOTE_ID}
                    className="text-sm font-bold"
                >
                    {t('form.note.label')}
                </Label>
                <Textarea
                    id={NOTE_ID}
                    rows={2}
                    aria-invalid={Boolean(errors.note)}
                    aria-describedby={NOTE_ERROR_ID}
                    {...form.register('note')}
                />
                <FieldError id={NOTE_ERROR_ID}>
                    {errors.note?.message}
                </FieldError>
            </Field>
        </>
    );
}
