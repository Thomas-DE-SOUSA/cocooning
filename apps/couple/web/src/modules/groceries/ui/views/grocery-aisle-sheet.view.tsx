'use client';

import type {
    GroceryAisleForm,
    GroceryAisleFormInput,
} from '@cocooning/couple-client-business-logic/groceries';
import type { UseFormReturn } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { SheetDeletion } from '@/shared/ui/sheet-deletion';
import { SheetTopBar } from '@/shared/ui/sheet-top-bar';
import { GROCERIES_NAMESPACE } from '../../data/groceries-i18n-namespace';
import { GroceryNameField } from '../components/grocery-name-field';

const FORM_ID = 'grocery-aisle';

type Props = {
    readonly isEdit: boolean;
    readonly form: UseFormReturn<
        GroceryAisleFormInput,
        unknown,
        GroceryAisleForm
    >;
    readonly isSaving: boolean;
    readonly isDeleting: boolean;
    readonly isBusy: boolean;
    readonly isDeletionAsked: boolean;
    readonly onCancel: () => void;
    readonly onSave: (form: GroceryAisleForm) => void;
    readonly onAskDeletion: () => void;
    readonly onConfirmDeletion: () => void;
    readonly onKeep: () => void;
};

// R8: the name of an aisle, the same for chez nous and chez moi; an aisle is deleted only once empty.
export function GroceryAisleSheetView(props: Props) {
    const { t } = useTranslation(GROCERIES_NAMESPACE);
    const { form } = props;
    return (
        <>
            <SheetTopBar
                formId={FORM_ID}
                title={t(
                    props.isEdit
                        ? 'aisleSheet.renameTitle'
                        : 'aisleSheet.createTitle',
                )}
                description={t('aisleSheet.description')}
                cancelLabel={t('aisleSheet.cancel')}
                submitLabel={t(
                    props.isEdit ? 'aisleSheet.save' : 'aisleSheet.create',
                )}
                pendingLabel={t('aisleSheet.saving')}
                isSubmitting={props.isSaving}
                isBusy={props.isBusy}
                onCancel={props.onCancel}
            />
            <form
                id={FORM_ID}
                method="post"
                noValidate
                onSubmit={form.handleSubmit(props.onSave)}
                className="flex flex-col gap-5 overflow-y-auto px-5 pt-2 pb-6"
            >
                <GroceryNameField
                    id="grocery-aisle-name"
                    label={t('aisleSheet.name')}
                    error={form.formState.errors.name?.message ?? null}
                    field={form.register('name')}
                />
                {props.isEdit ? (
                    <SheetDeletion
                        labels={{
                            ask: t('aisleSheet.deletion.ask'),
                            confirm: t('aisleSheet.deletion.confirm'),
                            deleting: t('aisleSheet.deletion.deleting'),
                            keep: t('aisleSheet.deletion.keep'),
                        }}
                        isPending={props.isDeleting}
                        isBusy={props.isBusy}
                        isDeletionAsked={props.isDeletionAsked}
                        onAskDeletion={props.onAskDeletion}
                        onConfirmDeletion={props.onConfirmDeletion}
                        onKeep={props.onKeep}
                    />
                ) : null}
            </form>
        </>
    );
}
