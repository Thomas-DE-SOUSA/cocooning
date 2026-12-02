'use client';

import { useTranslation } from 'react-i18next';
import { WISHLIST_NAMESPACE } from '../../data/wishlist-i18n-namespace';
import type { WishFormState } from '../../view-models/wish-form-state.view-model';
import { WishTextField } from './wish-text-field';

// R2: the title, then the free details: price in euros, size, shoe size, colour.
export function WishDetailsFields({ form }: { readonly form: WishFormState }) {
    const { t } = useTranslation(WISHLIST_NAMESPACE);
    const { errors } = form.formState;
    const errorOf = (message: string | undefined) => message ?? null;
    return (
        <>
            <WishTextField
                id="wish-title"
                label={t('form.title.label')}
                enterKeyHint="next"
                error={errorOf(errors.title?.message)}
                {...form.register('title')}
            />
            <div className="grid grid-cols-3 gap-2">
                <WishTextField
                    id="wish-price"
                    label={t('form.price.label')}
                    inputMode="decimal"
                    placeholder={t('form.price.placeholder')}
                    error={errorOf(errors.price?.message)}
                    {...form.register('price')}
                />
                <WishTextField
                    id="wish-size"
                    label={t('form.size.label')}
                    placeholder={t('form.size.placeholder')}
                    error={errorOf(errors.size?.message)}
                    {...form.register('size')}
                />
                <WishTextField
                    id="wish-shoe-size"
                    label={t('form.shoeSize.label')}
                    inputMode="decimal"
                    error={errorOf(errors.shoeSize?.message)}
                    {...form.register('shoeSize')}
                />
            </div>
            <WishTextField
                id="wish-color"
                label={t('form.color.label')}
                error={errorOf(errors.color?.message)}
                {...form.register('color')}
            />
        </>
    );
}
