import type {
    CalendarTaskForm,
    CalendarTaskFormInput,
} from '@cocooning/couple-client-business-logic/agenda';
import type { UseFormReturn } from 'react-hook-form';

// The form of the task sheet: the inputs as typed, the task as the schema gives it (decision 0035).
export type CalendarTaskFormApi = UseFormReturn<
    CalendarTaskFormInput,
    unknown,
    CalendarTaskForm
>;
