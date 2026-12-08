'use client';

import { ViewerAudienceEnum } from '@cocooning/couple-client-business-logic/agenda';
import { Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { CALENDAR_TASKS_NAMESPACE } from '../../data/calendar-tasks-i18n-namespace';
import type { CalendarTaskFormApi } from '../../view-models/calendar-task-form.view-model';
import { AudienceRadioGroup } from './audience-radio-group';
import { SwitchRow } from './switch-row';

type Props = {
    readonly form: CalendarTaskFormApi;
    readonly showsPrivacy: boolean;
};

// R15: « Qui la fait ». R20: with « Moi », « Rien que pour moi » shows to the author; another choice turns it off, the
// edit sending the visibility with the rest (R19).
export function CalendarTaskAudienceFields({ form, showsPrivacy }: Props) {
    const { t } = useTranslation(CALENDAR_TASKS_NAMESPACE);
    const isForMe = form.watch('audience') === ViewerAudienceEnum.ME;
    return (
        <>
            <Controller
                control={form.control}
                name="audience"
                render={({ field }) => (
                    <AudienceRadioGroup
                        idPrefix="calendar-task"
                        legend={t('form.audience.label')}
                        value={field.value}
                        error={form.formState.errors.audience?.message ?? null}
                        onChoose={(audience) => {
                            field.onChange(audience);
                            if (audience !== ViewerAudienceEnum.ME) {
                                form.setValue('isPrivate', false);
                            }
                        }}
                    />
                )}
            />
            {showsPrivacy && isForMe ? (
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
                            onCheckedChange={field.onChange}
                            onBlur={field.onBlur}
                        />
                    )}
                />
            ) : null}
        </>
    );
}
