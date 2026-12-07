import {
    createOutingFormSchema,
    type OutingForm,
    type OutingFormInput,
} from '@cocooning/couple-client-business-logic/outings';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { OUTINGS_NAMESPACE } from '../data/outings-i18n-namespace';
import type { OutingFormState } from '../view-models/outing-form-state.view-model';

// R1, R3 to R5: the details of a date, with the messages of the sheet (decision 0031). The country and the position of
// a place found stay in the form without a field.
export function useOutingForm(initial: OutingFormInput): OutingFormState {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    const schema = useMemo(() => createOutingFormSchema(t), [t]);
    return useForm<OutingFormInput, unknown, OutingForm>({
        resolver: zodResolver(schema),
        defaultValues: initial,
        mode: 'onSubmit',
        reValidateMode: 'onChange',
    });
}
