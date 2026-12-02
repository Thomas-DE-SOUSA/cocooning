import {
    createWishFormSchema,
    type WishForm,
    type WishFormInput,
} from '@cocooning/couple-client-business-logic/wishlist';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { WISHLIST_NAMESPACE } from '../data/wishlist-i18n-namespace';
import type { WishFormState } from '../view-models/wish-form-state.view-model';

// R2, R4, R6: the details of a wish, with the messages of the sheet (decision 0031).
export function useWishForm(initial: WishFormInput): WishFormState {
    const { t } = useTranslation(WISHLIST_NAMESPACE);
    const schema = useMemo(() => createWishFormSchema(t), [t]);
    return useForm<WishFormInput, unknown, WishForm>({
        resolver: zodResolver(schema),
        defaultValues: initial,
        mode: 'onSubmit',
        reValidateMode: 'onChange',
    });
}
