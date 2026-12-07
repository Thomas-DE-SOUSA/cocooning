'use client';

import type { OutingForm } from '@cocooning/couple-client-business-logic/outings';
import type { OutingLabelResponse } from '@cocooning/couple-contract/outings';
import { DrawerContent } from '@cocooning/design-system';
import { useTranslation } from 'react-i18next';
import { OUTINGS_NAMESPACE } from '../../data/outings-i18n-namespace';
import type { OutingFormState } from '../../view-models/outing-form-state.view-model';
import type { OutingPhotoField as PhotoField } from '../../view-models/outing-photo-field.view-model';
import { OutingDetailsFields } from '../components/outing-details-fields';
import { OutingLabelChips } from '../components/outing-label-chips';
import { OutingLinkField } from '../components/outing-link-field';
import { OutingPhotoField } from '../components/outing-photo-field';
import { OutingVisibilityPicker } from '../components/outing-visibility-picker';
import { SheetFooterButton } from '../components/sheet-footer-button';
import { SheetHeader } from '../components/sheet-header';

type Props = {
    readonly isEdition: boolean;
    readonly form: OutingFormState;
    readonly labels: readonly OutingLabelResponse[];
    // R5: the cuisine is offered for a Restaurant only.
    readonly hasCuisine: boolean;
    readonly canMakePrivate: boolean;
    readonly photo: PhotoField;
    readonly isFilling: boolean;
    readonly isSaving: boolean;
    readonly onNewLabel: () => void;
    readonly onFill: () => void;
    readonly onCancel: () => void;
    readonly onSubmit: (form: OutingForm) => void;
};

// « Nouveau date » or a date to edit (R1 to R7): label, name, address, price, cuisine of a restaurant, link and
// « Remplir », photo, note, « Pour nous deux / Rien que pour moi ». The fields scroll above a footer that keeps the save
// button in sight (decision 0063).
export function OutingSheetView({ form, ...props }: Props) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    const submit = props.isEdition
        ? { label: t('sheet.save'), pending: t('sheet.saving') }
        : { label: t('sheet.create'), pending: t('sheet.creating') };
    return (
        <DrawerContent>
            <SheetHeader
                title={t(
                    props.isEdition ? 'sheet.editTitle' : 'sheet.createTitle',
                )}
                description={t('sheet.description')}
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
                    <OutingLabelChips
                        form={form}
                        labels={props.labels}
                        onNewLabel={props.onNewLabel}
                    />
                    <OutingDetailsFields
                        form={form}
                        hasCuisine={props.hasCuisine}
                    />
                    <OutingLinkField
                        label={t('form.link.label')}
                        fillLabel={t('fill.label')}
                        fillingLabel={t('fill.filling')}
                        registration={form.register('link')}
                        error={form.formState.errors.link?.message ?? null}
                        isFilling={props.isFilling}
                        onFill={props.onFill}
                    />
                    <OutingPhotoField
                        {...props.photo}
                        addLabel={t('photo.add')}
                        hint={t('photo.hint')}
                    />
                    <OutingVisibilityPicker
                        form={form}
                        canMakePrivate={props.canMakePrivate}
                    />
                </div>
                <SheetFooterButton
                    label={submit.label}
                    pendingLabel={submit.pending}
                    isPending={props.isSaving}
                />
            </form>
        </DrawerContent>
    );
}
