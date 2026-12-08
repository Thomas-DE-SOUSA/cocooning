'use client';

import {
    type CalendarEventForm,
    type CalendarEventFormInput,
    type ViewerAudience,
    ViewerAudienceEnum,
} from '@cocooning/couple-client-business-logic/agenda';
import { Controller, type UseFormReturn } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { AGENDA_NAMESPACE } from '../../data/agenda-i18n-namespaces';
import { AudienceRadioGroup } from './audience-radio-group';

type Props = {
    readonly form: UseFormReturn<
        CalendarEventFormInput,
        unknown,
        CalendarEventForm
    >;
    readonly turnsPrivacyOff: boolean;
};

// R11: "Pour qui". At creation, "Toi" or "Nous deux" turns "Rien que pour moi" off; an edit keeps the visibility to
// its own command (R8) and the form refuses the mismatch.
export function AudiencePicker({ form, turnsPrivacyOff }: Props) {
    const { t } = useTranslation(AGENDA_NAMESPACE);
    const error = form.formState.errors.audience?.message ?? null;
    const choose = (
        audience: ViewerAudience,
        onChange: (value: ViewerAudience) => void,
    ) => {
        onChange(audience);
        if (turnsPrivacyOff && audience !== ViewerAudienceEnum.ME) {
            form.setValue('isPrivate', false);
        }
    };
    return (
        <Controller
            control={form.control}
            name="audience"
            render={({ field }) => (
                <AudienceRadioGroup
                    idPrefix="calendar-event"
                    legend={t('form.audience.label')}
                    value={field.value}
                    error={error}
                    onChoose={(audience) => choose(audience, field.onChange)}
                />
            )}
        />
    );
}
