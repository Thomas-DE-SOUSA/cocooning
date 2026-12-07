import {
    createOutingMemoryFormSchema,
    type OutingMemoryForm,
    type OutingMemoryFormInput,
} from '@cocooning/couple-client-business-logic/outings';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { OUTINGS_NAMESPACE } from '../data/outings-i18n-namespace';
import type { OutingMemoryFormState } from '../view-models/outing-form-state.view-model';

// R12: « On l'a fait », the day (today in Paris to start with) and a word (decision 0031).
export function useMarkDoneForm(today: string): OutingMemoryFormState {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    const schema = useMemo(() => createOutingMemoryFormSchema(t), [t]);
    return useForm<OutingMemoryFormInput, unknown, OutingMemoryForm>({
        resolver: zodResolver(schema),
        defaultValues: { day: today, note: '' },
        mode: 'onSubmit',
        reValidateMode: 'onChange',
    });
}
