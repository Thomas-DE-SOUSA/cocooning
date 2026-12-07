'use client';

import type { OutingLabelForm } from '@cocooning/couple-client-business-logic/outings';
import {
    DrawerContent,
    Field,
    FieldError,
    Input,
    Label,
} from '@cocooning/design-system';
import { useTranslation } from 'react-i18next';
import { OUTINGS_NAMESPACE } from '../../data/outings-i18n-namespace';
import type { OutingLabelFormState } from '../../view-models/outing-form-state.view-model';
import {
    type OutingLabelCommand,
    OutingLabelCommandEnum,
} from '../../view-models/outing-label-sheet.view-model';
import { LabelColorPicker } from '../components/label-color-picker';
import { OutingLabelDeletion } from '../components/outing-label-deletion';
import { SheetFooterButton } from '../components/sheet-footer-button';
import { SheetHeader } from '../components/sheet-header';

type Props = {
    readonly isEdition: boolean;
    // R8: Restaurant opens the cuisine and is never deleted.
    readonly isDeletable: boolean;
    readonly form: OutingLabelFormState;
    readonly pending: OutingLabelCommand | null;
    readonly isBusy: boolean;
    readonly isDeletionAsked: boolean;
    readonly onCancel: () => void;
    readonly onSubmit: (form: OutingLabelForm) => void;
    readonly onAskDeletion: () => void;
    readonly onConfirmDeletion: () => void;
    readonly onKeep: () => void;
};

const NAME_ID = 'outing-label-name';
const NAME_ERROR_ID = 'outing-label-name-error';

// R7, R8: the name and the colour of a label of the couple; an edited one can also be deleted, but Restaurant.
export function OutingLabelSheetView({ form, ...props }: Props) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    const { errors } = form.formState;
    const submit = props.isEdition
        ? { label: t('labelSheet.save'), pending: t('labelSheet.saving') }
        : { label: t('labelSheet.create'), pending: t('labelSheet.creating') };
    return (
        <DrawerContent>
            <SheetHeader
                title={t(
                    props.isEdition
                        ? 'labelSheet.editTitle'
                        : 'labelSheet.createTitle',
                )}
                description={t('labelSheet.description')}
                cancelLabel={t('sheet.cancel')}
                onCancel={props.onCancel}
            />
            <form
                method="post"
                noValidate
                onSubmit={form.handleSubmit(props.onSubmit)}
                className="flex min-h-0 flex-1 flex-col"
            >
                <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-5 pt-2 pb-5">
                    <Field>
                        <Label htmlFor={NAME_ID}>
                            {t('form.labelName.label')}
                        </Label>
                        <Input
                            id={NAME_ID}
                            autoComplete="off"
                            enterKeyHint="done"
                            aria-invalid={Boolean(errors.name)}
                            aria-describedby={NAME_ERROR_ID}
                            {...form.register('name')}
                        />
                        <FieldError id={NAME_ERROR_ID}>
                            {errors.name?.message}
                        </FieldError>
                    </Field>
                    <LabelColorPicker form={form} />
                    {props.isEdition ? (
                        <OutingLabelDeletion
                            isDeletable={props.isDeletable}
                            isPending={
                                props.pending === OutingLabelCommandEnum.DELETE
                            }
                            isBusy={props.isBusy}
                            isDeletionAsked={props.isDeletionAsked}
                            onAskDeletion={props.onAskDeletion}
                            onConfirmDeletion={props.onConfirmDeletion}
                            onKeep={props.onKeep}
                        />
                    ) : (
                        <p className="text-sm text-muted-foreground">
                            {t('labelSheet.sharedHint')}
                        </p>
                    )}
                </div>
                <SheetFooterButton
                    label={submit.label}
                    pendingLabel={submit.pending}
                    isPending={
                        props.pending !== null &&
                        props.pending !== OutingLabelCommandEnum.DELETE
                    }
                />
            </form>
        </DrawerContent>
    );
}
