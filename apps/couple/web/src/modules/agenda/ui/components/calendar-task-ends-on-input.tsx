'use client';

import { Button, cn, Input } from '@cocooning/design-system';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { CALENDAR_TASKS_NAMESPACE } from '../../data/calendar-tasks-i18n-namespace';
import type { CalendarTaskFormApi } from '../../view-models/calendar-task-form.view-model';
import { NATIVE_INPUT } from './native-input-classes';

type Props = {
    readonly form: CalendarTaskFormApi;
    readonly errorId: string;
};

// R15: « Jusqu'au » reads « Sans fin » while empty; the date input lies over it, so a touch still opens the picker.
export function CalendarTaskEndsOnInput({ form, errorId }: Props) {
    const { t } = useTranslation(CALENDAR_TASKS_NAMESPACE);
    const isEmpty = form.watch('endsOn') === '';
    const clear = () =>
        form.setValue('endsOn', '', {
            shouldDirty: true,
            shouldValidate: form.formState.isSubmitted,
        });
    return (
        <div className="relative flex items-center">
            {isEmpty ? (
                <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 right-0 flex items-center text-base text-muted-foreground"
                >
                    {t('form.moment.noEnd')}
                </span>
            ) : null}
            <Input
                id="endsOn"
                type="date"
                className={cn(NATIVE_INPUT, isEmpty ? 'opacity-0' : null)}
                aria-invalid={Boolean(form.formState.errors.endsOn)}
                aria-describedby={errorId}
                {...form.register('endsOn')}
            />
            {isEmpty ? null : (
                <Button
                    variant="ghost"
                    className="size-11 px-0 text-muted-foreground"
                    aria-label={t('form.moment.clearEndsOn')}
                    onClick={clear}
                >
                    <X aria-hidden />
                </Button>
            )}
        </div>
    );
}
