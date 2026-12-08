'use client';

import type { OutingMemoryForm } from '@cocooning/couple-client-business-logic/outings';
import {
    DrawerContent,
    Field,
    FieldError,
    Label,
    Textarea,
} from '@cocooning/design-system';
import { useTranslation } from 'react-i18next';
import { OUTINGS_NAMESPACE } from '../../data/outings-i18n-namespace';
import type { MemoryVisibilityChoice } from '../../view-models/memory-visibility.view-model';
import type { OutingMemoryFormState } from '../../view-models/outing-form-state.view-model';
import type { OutingPhotoField as PhotoField } from '../../view-models/outing-photo-field.view-model';
import { MemoryVisibilityField } from '../components/memory-visibility-field';
import { OutingPhotoField } from '../components/outing-photo-field';
import { OutingTextField } from '../components/outing-text-field';
import { SheetFooterButton } from '../components/sheet-footer-button';
import { SheetHeader } from '../components/sheet-header';

type Props = {
    readonly form: OutingMemoryFormState;
    readonly photo: PhotoField;
    // R13: null on a shared date, which stays shared.
    readonly visibility: MemoryVisibilityChoice | null;
    readonly isSaving: boolean;
    readonly onCancel: () => void;
    readonly onSubmit: (form: OutingMemoryForm) => void;
};

const NOTE_ID = 'memory-note';
const NOTE_ERROR_ID = 'memory-note-error';

// R12, R13: « On l'a fait », the day (today to start with), a word, a photo and, on one of my dates, who sees the
// memory; then the date goes into « Souvenirs ».
export function MarkDoneSheetView({ form, ...props }: Props) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    const { errors } = form.formState;
    return (
        <DrawerContent>
            <SheetHeader
                title={t('doneSheet.title')}
                description={t('doneSheet.description')}
                cancelLabel={t('sheet.cancel')}
                onCancel={props.onCancel}
            />
            <form
                method="post"
                noValidate
                onSubmit={form.handleSubmit(props.onSubmit)}
                className="flex min-h-0 flex-1 flex-col"
            >
                <div className="flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto px-4 pt-1 pb-4">
                    <OutingTextField
                        id="memory-day"
                        type="date"
                        label={t('form.day.label')}
                        error={errors.day?.message ?? null}
                        {...form.register('day')}
                    />
                    <Field className="gap-1.5">
                        <Label
                            htmlFor={NOTE_ID}
                            className="text-sm font-bold"
                        >
                            {t('form.memoryNote.label')}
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
                    <OutingPhotoField
                        {...props.photo}
                        addLabel={t('doneSheet.photo')}
                        hint={null}
                    />
                    {props.visibility === null ? null : (
                        <MemoryVisibilityField choice={props.visibility} />
                    )}
                </div>
                <SheetFooterButton
                    label={t('doneSheet.save')}
                    pendingLabel={t('doneSheet.saving')}
                    isPending={props.isSaving}
                />
            </form>
        </DrawerContent>
    );
}
