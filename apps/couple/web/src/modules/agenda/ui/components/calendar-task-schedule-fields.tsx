'use client';

import { FieldError, Input } from '@cocooning/design-system';
import { useTranslation } from 'react-i18next';
import { CALENDAR_TASKS_NAMESPACE } from '../../data/calendar-tasks-i18n-namespace';
import type { CalendarTaskFormApi } from '../../view-models/calendar-task-form.view-model';
import { CalendarTaskEndsOnInput } from './calendar-task-ends-on-input';
import { CalendarTaskIntervalRow } from './calendar-task-interval-row';
import { NATIVE_INPUT } from './native-input-classes';
import { SettingsRow } from './settings-row';

type Props = {
    readonly form: CalendarTaskFormApi;
    readonly onStepInterval: (step: number) => void;
};

const SCHEDULE_FIELDS = ['intervalDays', 'startsOn', 'endsOn'] as const;
type ScheduleField = (typeof SCHEDULE_FIELDS)[number];

const errorIdOf = (field: ScheduleField) => `calendar-task-${field}-error`;

// R15: how often, from which day and until which day, grouped like the phone settings.
export function CalendarTaskScheduleFields({ form, onStepInterval }: Props) {
    const { t } = useTranslation(CALENDAR_TASKS_NAMESPACE);
    const { errors } = form.formState;
    return (
        <div className="flex flex-col gap-2">
            <div className="divide-y divide-border rounded-xl border border-border bg-background">
                <CalendarTaskIntervalRow
                    intervalDays={form.watch('intervalDays')}
                    onStep={onStepInterval}
                />
                <SettingsRow
                    label={t('form.moment.startsOn')}
                    htmlFor="startsOn"
                >
                    <Input
                        id="startsOn"
                        type="date"
                        className={NATIVE_INPUT}
                        aria-invalid={Boolean(errors.startsOn)}
                        aria-describedby={errorIdOf('startsOn')}
                        {...form.register('startsOn')}
                    />
                </SettingsRow>
                <SettingsRow
                    label={t('form.moment.endsOn')}
                    htmlFor="endsOn"
                >
                    <CalendarTaskEndsOnInput
                        form={form}
                        errorId={errorIdOf('endsOn')}
                    />
                </SettingsRow>
            </div>
            {SCHEDULE_FIELDS.map((field) => (
                <FieldError
                    key={field}
                    id={errorIdOf(field)}
                >
                    {errors[field]?.message}
                </FieldError>
            ))}
        </div>
    );
}
