'use client';

import { Field, FieldError, Label, Textarea } from '@cocooning/design-system';
import { useTranslation } from 'react-i18next';
import { WISHLIST_NAMESPACE } from '../../data/wishlist-i18n-namespace';
import type { WishFormState } from '../../view-models/wish-form-state.view-model';

const NOTE_ID = 'wish-note';
const NOTE_ERROR_ID = 'wish-note-error';

// R2: a free note on the wish, 2 000 signs at most.
export function WishNoteField({ form }: { readonly form: WishFormState }) {
    const { t } = useTranslation(WISHLIST_NAMESPACE);
    const { errors } = form.formState;
    return (
        <Field className="gap-1.5">
            <Label
                htmlFor={NOTE_ID}
                className="text-sm font-semibold text-muted-foreground"
            >
                {t('form.note.label')}
            </Label>
            <Textarea
                id={NOTE_ID}
                rows={2}
                className="min-h-16 resize-none"
                aria-invalid={Boolean(errors.note)}
                aria-describedby={NOTE_ERROR_ID}
                {...form.register('note')}
            />
            <FieldError id={NOTE_ERROR_ID}>{errors.note?.message}</FieldError>
        </Field>
    );
}
