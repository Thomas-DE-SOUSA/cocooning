'use client';

import type {
    NewGroceryProductForm,
    NewGroceryProductFormInput,
} from '@cocooning/couple-client-business-logic/groceries';
import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import type { UseFormReturn } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { SheetTopBar } from '@/shared/ui/sheet-top-bar';
import { SwitchRow } from '../components/switch-row';
import { GROCERIES_NAMESPACE } from '../../data/groceries-i18n-namespace';
import type {
    GroceryAisleOption,
    NewGroceryAisleSlot,
} from '../../view-models/grocery-aisle-choice.view-model';
import type { TakenGroceryProduct } from '../../view-models/grocery-list-screen.view-model';
import { AisleChips } from '../components/aisle-chips';
import { GroceryNameField } from '../components/grocery-name-field';
import { TakenProductNotice } from '../components/taken-product-notice';

const FORM_ID = 'new-grocery-product';

type Props = {
    readonly kind: GroceryListKind;
    readonly form: UseFormReturn<
        NewGroceryProductFormInput,
        unknown,
        NewGroceryProductForm
    >;
    readonly aisles: readonly GroceryAisleOption[];
    readonly newAisle: NewGroceryAisleSlot;
    readonly taken: TakenGroceryProduct | null;
    readonly isPending: boolean;
    readonly onCancel: () => void;
    readonly onCreate: (form: NewGroceryProductForm) => void;
    readonly onUseTaken: (productId: string) => void;
};

// R6: a new product needs its name and its aisle; « Il manque chez moi » (or « chez mon âme sœur ») is on by default.
export function NewGroceryProductSheetView(props: Props) {
    const { t } = useTranslation(GROCERIES_NAMESPACE);
    const { form } = props;
    const { errors } = form.formState;
    return (
        <>
            <SheetTopBar
                formId={FORM_ID}
                title={t('newProduct.title')}
                description={t('newProduct.description')}
                cancelLabel={t('newProduct.cancel')}
                submitLabel={t('newProduct.submit')}
                pendingLabel={t('newProduct.adding')}
                isSubmitting={props.isPending}
                isBusy={props.isPending}
                onCancel={props.onCancel}
            />
            <form
                id={FORM_ID}
                method="post"
                noValidate
                onSubmit={form.handleSubmit(props.onCreate)}
                className="flex flex-col gap-5 overflow-y-auto px-5 pt-2 pb-6"
            >
                <GroceryNameField
                    id="new-grocery-product-name"
                    label={t('newProduct.name')}
                    error={errors.name?.message ?? null}
                    field={form.register('name')}
                />
                {props.taken === null ? null : (
                    <TakenProductNotice
                        taken={props.taken}
                        onUse={props.onUseTaken}
                    />
                )}
                <AisleChips
                    aisles={props.aisles}
                    selectedAisleId={form.watch('aisleId')}
                    error={errors.aisleId?.message ?? null}
                    newAisle={props.newAisle}
                    onSelect={(aisleId) =>
                        form.setValue('aisleId', aisleId, {
                            shouldValidate: true,
                        })
                    }
                />
                <SwitchRow
                    id="new-grocery-product-missing"
                    label={t(`newProduct.missing.${props.kind}`)}
                    hint={t('newProduct.missingHint')}
                    checked={form.watch('missing')}
                    onCheckedChange={(missing) =>
                        form.setValue('missing', missing)
                    }
                />
            </form>
        </>
    );
}
