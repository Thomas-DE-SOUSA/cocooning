'use client';

import type { CalendarTaskForm } from '@cocooning/couple-client-business-logic/agenda';
import { Field, FieldError, Input, Label } from '@cocooning/design-system';
import { useTranslation } from 'react-i18next';
import { CALENDAR_TASKS_NAMESPACE } from '../../data/calendar-tasks-i18n-namespace';
import type { CalendarTaskFormApi } from '../../view-models/calendar-task-form.view-model';
import { CalendarTaskAudienceFields } from '../components/calendar-task-audience-fields';
import { CalendarTaskReminderFields } from '../components/calendar-task-reminder-fields';
import { CalendarTaskScheduleFields } from '../components/calendar-task-schedule-fields';

type Props = {
    readonly formId: string;
    readonly form: CalendarTaskFormApi;
    readonly showsPrivacy: boolean;
    readonly nextOccurrences: string | null;
    readonly onStepInterval: (step: number) => void;
    readonly onSubmit: (form: CalendarTaskForm) => void;
};

const TITLE_ERROR_ID = 'calendar-task-title-error';

// The form of the task sheet (R15, R20, R21); its submit button sits in the top row of the sheet, linked by formId.
export function CalendarTaskFormView({
    formId,
    form,
    showsPrivacy,
    nextOccurrences,
    onStepInterval,
    onSubmit,
}: Props) {
    const { t } = useTranslation(CALENDAR_TASKS_NAMESPACE);
    const { errors } = form.formState;
    return (
        <form
            id={formId}
            method="post"
            noValidate
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex flex-col gap-5"
        >
            <Field>
                <Label htmlFor="title">{t('form.title.label')}</Label>
                <Input
                    id="title"
                    autoComplete="off"
                    enterKeyHint="done"
                    aria-invalid={Boolean(errors.title)}
                    aria-describedby={TITLE_ERROR_ID}
                    {...form.register('title')}
                />
                <FieldError id={TITLE_ERROR_ID}>
                    {errors.title?.message}
                </FieldError>
            </Field>
            <CalendarTaskAudienceFields
                form={form}
                showsPrivacy={showsPrivacy}
            />
            <CalendarTaskScheduleFields
                form={form}
                onStepInterval={onStepInterval}
            />
            <CalendarTaskReminderFields form={form} />
            {nextOccurrences === null ? null : (
                <p className="text-sm text-muted-foreground">
                    {t('form.nextOccurrences', { days: nextOccurrences })}
                </p>
            )}
        </form>
    );
}
