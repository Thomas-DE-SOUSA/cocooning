'use client';

import {
    type CalendarEventForm,
    type CalendarEventFormInput,
    ViewerAudienceEnum,
} from '@cocooning/couple-client-business-logic/agenda';
import { Controller, type UseFormReturn } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { AGENDA_NAMESPACE } from '../../data/agenda-i18n-namespaces';
import { SwitchRow } from './switch-row';

type Props = {
    readonly form: UseFormReturn<
        CalendarEventFormInput,
        unknown,
        CalendarEventForm
    >;
};

// R3 at creation, R8 when the author edits: the other partner never sees this row. R11: kept for me, it is for me.
export function CalendarEventPrivacyRow({ form }: Props) {
    const { t } = useTranslation(AGENDA_NAMESPACE);
    return (
        <Controller
            control={form.control}
            name="isPrivate"
            render={({ field }) => (
                <SwitchRow
                    id="isPrivate"
                    label={t('form.isPrivate.label')}
                    hint={t('form.isPrivate.hint')}
                    checked={field.value}
                    className="rounded-xl border border-border bg-background"
                    onCheckedChange={(checked) => {
                        field.onChange(checked);
                        if (checked) {
                            form.setValue('audience', ViewerAudienceEnum.ME);
                        }
                    }}
                    onBlur={field.onBlur}
                />
            )}
        />
    );
}
