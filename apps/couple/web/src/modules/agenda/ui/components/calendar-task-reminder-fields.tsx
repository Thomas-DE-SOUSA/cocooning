'use client';

import { FieldError, Input } from '@cocooning/design-system';
import { Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { CALENDAR_TASKS_NAMESPACE } from '../../data/calendar-tasks-i18n-namespace';
import { DEFAULT_REMINDER_AT } from '../../presenters/calendar-task-form.presenter';
import type { CalendarTaskFormApi } from '../../view-models/calendar-task-form.view-model';
import { NATIVE_INPUT } from './native-input-classes';
import { SettingsRow } from './settings-row';
import { SwitchRow } from './switch-row';

const ERROR_ID = 'calendar-task-reminderAt-error';

// R21: « Me le rappeler », then the hour of Paris it rings if the task is not done; switched on, it starts at 20:00.
export function CalendarTaskReminderFields({
    form,
}: {
    readonly form: CalendarTaskFormApi;
}) {
    const { t } = useTranslation(CALENDAR_TASKS_NAMESPACE);
    const turnOn = (checked: boolean) => {
        if (checked && form.getValues('reminderAt') === '') {
            form.setValue('reminderAt', DEFAULT_REMINDER_AT);
        }
    };
    return (
        <div className="flex flex-col gap-2">
            <div className="divide-y divide-border rounded-xl border border-border bg-background">
                <Controller
                    control={form.control}
                    name="hasReminder"
                    render={({ field }) => (
                        <SwitchRow
                            id="hasReminder"
                            label={t('form.reminder.label')}
                            hint={t('form.reminder.hint')}
                            checked={field.value}
                            className={null}
                            onCheckedChange={(checked) => {
                                turnOn(checked);
                                field.onChange(checked);
                            }}
                            onBlur={field.onBlur}
                        />
                    )}
                />
                {form.watch('hasReminder') ? (
                    <SettingsRow
                        label={t('form.reminder.at')}
                        htmlFor="reminderAt"
                    >
                        <Input
                            id="reminderAt"
                            type="time"
                            className={NATIVE_INPUT}
                            aria-invalid={Boolean(
                                form.formState.errors.reminderAt,
                            )}
                            aria-describedby={ERROR_ID}
                            {...form.register('reminderAt')}
                        />
                    </SettingsRow>
                ) : null}
            </div>
            <FieldError id={ERROR_ID}>
                {form.formState.errors.reminderAt?.message}
            </FieldError>
        </div>
    );
}
