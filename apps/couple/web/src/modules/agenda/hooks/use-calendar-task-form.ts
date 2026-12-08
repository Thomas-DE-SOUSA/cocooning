import {
    type CalendarTaskForm,
    type CalendarTaskFormInput,
    createCalendarTaskFormSchema,
} from '@cocooning/couple-client-business-logic/agenda';
import { zodResolver } from '@hookform/resolvers/zod';
import { useCallback, useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { CALENDAR_TASKS_NAMESPACE } from '../data/calendar-tasks-i18n-namespace';
import { presentSteppedInterval } from '../presenters/calendar-task-form.presenter';
import { presentNextOccurrences } from '../presenters/calendar-task-next-occurrences.presenter';

// R15: « − Tous les 2 jours + » steps the interval; « Prochaines fois » follows the fields as they are typed.
export function useCalendarTaskForm(
    initial: CalendarTaskFormInput,
    today: string,
) {
    const { t } = useTranslation(CALENDAR_TASKS_NAMESPACE);
    const schema = useMemo(() => createCalendarTaskFormSchema(t), [t]);
    const form = useForm<CalendarTaskFormInput, unknown, CalendarTaskForm>({
        resolver: zodResolver(schema),
        defaultValues: initial,
        mode: 'onSubmit',
        reValidateMode: 'onChange',
    });
    const [intervalDays, startsOn, endsOn] = useWatch({
        control: form.control,
        name: ['intervalDays', 'startsOn', 'endsOn'],
    });
    const stepInterval = useCallback(
        (step: number) =>
            form.setValue(
                'intervalDays',
                presentSteppedInterval(form.getValues('intervalDays'), step),
                {
                    shouldDirty: true,
                    shouldValidate: form.formState.isSubmitted,
                },
            ),
        [form],
    );
    return {
        form,
        stepInterval,
        nextOccurrences: presentNextOccurrences(
            { intervalDays, startsOn, endsOn },
            today,
        ),
    };
}
