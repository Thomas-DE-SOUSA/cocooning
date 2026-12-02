import {
    createWishLabelFormSchema,
    type WishLabelForm,
} from '@cocooning/couple-client-business-logic/wishlist';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo } from 'react';
import { type UseFormReturn, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { WISHLIST_NAMESPACE } from '../data/wishlist-i18n-namespace';

// R6: the name and the colour of a wish label, with the messages of the sheet (decision 0031).
export function useWishLabelForm(
    initial: WishLabelForm,
): UseFormReturn<WishLabelForm> {
    const { t } = useTranslation(WISHLIST_NAMESPACE);
    const schema = useMemo(() => createWishLabelFormSchema(t), [t]);
    return useForm<WishLabelForm>({
        resolver: zodResolver(schema),
        defaultValues: initial,
        mode: 'onSubmit',
        reValidateMode: 'onChange',
    });
}
