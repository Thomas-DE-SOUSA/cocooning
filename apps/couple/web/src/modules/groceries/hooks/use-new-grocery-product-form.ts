import {
    createNewGroceryProductFormSchema,
    type NewGroceryProductForm,
    type NewGroceryProductFormInput,
    toNewGroceryProductFormInput,
} from '@cocooning/couple-client-business-logic/groceries';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { GROCERIES_NAMESPACE } from '../data/groceries-i18n-namespace';

// R6: « Nouveau produit » opens with the typed name, no aisle chosen yet and « Il manque » on (decision 0031).
export function useNewGroceryProductForm(name: string) {
    const { t } = useTranslation(GROCERIES_NAMESPACE);
    const schema = useMemo(() => createNewGroceryProductFormSchema(t), [t]);
    return useForm<NewGroceryProductFormInput, unknown, NewGroceryProductForm>({
        resolver: zodResolver(schema),
        defaultValues: toNewGroceryProductFormInput(name),
        mode: 'onSubmit',
        reValidateMode: 'onChange',
    });
}
