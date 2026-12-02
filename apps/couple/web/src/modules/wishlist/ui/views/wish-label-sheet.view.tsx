'use client';

import type { WishLabelForm } from '@cocooning/couple-client-business-logic/wishlist';
import {
    Button,
    DrawerContent,
    Field,
    FieldError,
    Input,
    Label,
    Spinner,
} from '@cocooning/design-system';
import type { UseFormReturn } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { WISHLIST_NAMESPACE } from '../../data/wishlist-i18n-namespace';
import { SheetHeader } from '../components/sheet-header';
import { WishLabelColorPicker } from '../components/wish-label-color-picker';

type Props = {
    readonly form: UseFormReturn<WishLabelForm>;
    readonly isCreating: boolean;
    readonly onCancel: () => void;
    readonly onSubmit: (form: WishLabelForm) => void;
};

const NAME_ID = 'wish-label-name';
const NAME_ERROR_ID = 'wish-label-name-error';

// R6: the name and the colour of a new wish label, shared by the couple.
export function WishLabelSheetView({
    form,
    isCreating,
    onCancel,
    onSubmit,
}: Props) {
    const { t } = useTranslation(WISHLIST_NAMESPACE);
    const { errors } = form.formState;
    return (
        <DrawerContent>
            <SheetHeader
                title={t('labelSheet.title')}
                description={t('labelSheet.description')}
                cancelLabel={t('sheet.cancel')}
                onCancel={onCancel}
            />
            <form
                method="post"
                noValidate
                onSubmit={form.handleSubmit(onSubmit)}
                className="flex flex-col gap-5 overflow-y-auto px-5 pt-2 pb-6"
            >
                <Field>
                    <Label htmlFor={NAME_ID}>{t('form.labelName.label')}</Label>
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
                <WishLabelColorPicker form={form} />
                <p className="text-sm text-muted-foreground">
                    {t('labelSheet.sharedHint')}
                </p>
                <Button
                    type="submit"
                    className="h-13"
                    disabled={isCreating}
                    aria-busy={isCreating}
                >
                    {isCreating ? (
                        <Spinner aria-label={t('labelSheet.creating')} />
                    ) : (
                        t('labelSheet.create')
                    )}
                </Button>
            </form>
        </DrawerContent>
    );
}
