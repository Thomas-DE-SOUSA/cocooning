import {
    createGroceryAisleFormSchema,
    type GroceryAisleForm,
    type GroceryAisleFormInput,
} from '@cocooning/couple-client-business-logic/groceries';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { GROCERIES_NAMESPACE } from '../data/groceries-i18n-namespace';

// R8: the name of an aisle, to create or rename it (decision 0031).
export function useGroceryAisleForm(name: string) {
    const { t } = useTranslation(GROCERIES_NAMESPACE);
    const schema = useMemo(() => createGroceryAisleFormSchema(t), [t]);
    return useForm<GroceryAisleFormInput, unknown, GroceryAisleForm>({
        resolver: zodResolver(schema),
        defaultValues: { name },
        mode: 'onSubmit',
        reValidateMode: 'onChange',
    });
}
