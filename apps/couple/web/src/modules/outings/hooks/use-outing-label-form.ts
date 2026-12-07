import {
    createOutingLabelFormSchema,
    type OutingLabelForm,
} from '@cocooning/couple-client-business-logic/outings';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { OUTINGS_NAMESPACE } from '../data/outings-i18n-namespace';
import type { OutingLabelFormState } from '../view-models/outing-form-state.view-model';

// R7: the name and the colour of a date label, with the messages of the sheet (decision 0031).
export function useOutingLabelForm(
    initial: OutingLabelForm,
): OutingLabelFormState {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    const schema = useMemo(() => createOutingLabelFormSchema(t), [t]);
    return useForm<OutingLabelForm>({
        resolver: zodResolver(schema),
        defaultValues: initial,
        mode: 'onSubmit',
        reValidateMode: 'onChange',
    });
}
