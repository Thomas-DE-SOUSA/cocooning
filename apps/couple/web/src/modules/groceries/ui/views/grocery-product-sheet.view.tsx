'use client';

import type {
    GroceryProductForm,
    GroceryProductFormInput,
} from '@cocooning/couple-client-business-logic/groceries';
import type { UseFormReturn } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { SheetDeletion } from '@/shared/ui/sheet-deletion';
import { SheetTopBar } from '@/shared/ui/sheet-top-bar';
import { GROCERIES_NAMESPACE } from '../../data/groceries-i18n-namespace';
import type { GroceryAisleOption } from '../../view-models/grocery-aisle-choice.view-model';
import { AisleChips } from '../components/aisle-chips';
import { GroceryNameField } from '../components/grocery-name-field';

const FORM_ID = 'grocery-product';

type Props = {
    readonly isEdit: boolean;
    readonly form: UseFormReturn<
        GroceryProductFormInput,
        unknown,
        GroceryProductForm
    >;
    readonly aisles: readonly GroceryAisleOption[];
    readonly isSaving: boolean;
    readonly isDeleting: boolean;
    readonly isBusy: boolean;
    readonly isDeletionAsked: boolean;
    readonly onCancel: () => void;
    readonly onSave: (form: GroceryProductForm) => void;
    readonly onAskDeletion: () => void;
    readonly onConfirmDeletion: () => void;
    readonly onKeep: () => void;
};

// R7: a product of the couple, the same in the three lists: its name, its aisle, and its deletion confirmed once more.
export function GroceryProductSheetView(props: Props) {
    const { t } = useTranslation(GROCERIES_NAMESPACE);
    const { form } = props;
    const { errors } = form.formState;
    return (
        <>
            <SheetTopBar
                formId={FORM_ID}
                title={t(
                    props.isEdit
                        ? 'productSheet.editTitle'
                        : 'productSheet.createTitle',
                )}
                description={t('productSheet.description')}
                cancelLabel={t('productSheet.cancel')}
                submitLabel={t(
                    props.isEdit ? 'productSheet.save' : 'productSheet.create',
                )}
                pendingLabel={t('productSheet.saving')}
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
                    id="grocery-product-name"
                    label={t('newProduct.name')}
                    error={errors.name?.message ?? null}
                    field={form.register('name')}
                />
                <AisleChips
                    aisles={props.aisles}
                    selectedAisleId={form.watch('aisleId')}
                    error={errors.aisleId?.message ?? null}
                    newAisle={null}
                    onSelect={(aisleId) =>
                        form.setValue('aisleId', aisleId, {
                            shouldValidate: true,
                        })
                    }
                />
                {props.isEdit ? (
                    <div className="flex flex-col gap-2">
                        {props.isDeletionAsked ? (
                            <p className="text-sm text-muted-foreground">
                                {t('productSheet.deletion.warning')}
                            </p>
                        ) : null}
                        <SheetDeletion
                            labels={{
                                ask: t('productSheet.deletion.ask'),
                                confirm: t('productSheet.deletion.confirm'),
                                deleting: t('productSheet.deletion.deleting'),
                                keep: t('productSheet.deletion.keep'),
                            }}
                            isPending={props.isDeleting}
                            isBusy={props.isBusy}
                            isDeletionAsked={props.isDeletionAsked}
                            onAskDeletion={props.onAskDeletion}
                            onConfirmDeletion={props.onConfirmDeletion}
                            onKeep={props.onKeep}
                        />
                    </div>
                ) : null}
            </form>
        </>
    );
}
