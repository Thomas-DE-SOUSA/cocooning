import {
    createGroceryProductFormSchema,
    type GroceryProductForm,
    type GroceryProductFormInput,
    toGroceryProductFormInput,
} from '@cocooning/couple-client-business-logic/groceries';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { GROCERIES_NAMESPACE } from '../data/groceries-i18n-namespace';

// R6, R7: the name and the aisle of a product, empty for a new one put in the aisle it was added from.
export function useGroceryProductForm(name: string, aisleId: string) {
    const { t } = useTranslation(GROCERIES_NAMESPACE);
    const schema = useMemo(() => createGroceryProductFormSchema(t), [t]);
    return useForm<GroceryProductFormInput, unknown, GroceryProductForm>({
        resolver: zodResolver(schema),
        defaultValues: toGroceryProductFormInput({ name }, aisleId),
        mode: 'onSubmit',
        reValidateMode: 'onChange',
    });
}
