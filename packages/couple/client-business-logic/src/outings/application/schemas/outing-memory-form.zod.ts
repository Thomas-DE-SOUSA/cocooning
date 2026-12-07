import { OUTING_MEMORY_NOTE_MAX_LENGTH } from '@cocooning/couple-shared-kernel/limits';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import { isCalendarDay } from '@cocooning/shared-kernel/utils';
import { z } from 'zod';
import type { Translator } from '../../../shared/translator';
import { optionalText } from '../../../shared/form-fields.zod';
import { toParisDay } from '../../domain/models/paris-day';

const memoryNote = (t: Translator) =>
    optionalText(OUTING_MEMORY_NOTE_MAX_LENGTH, t('form.note.errors.tooLong'));

const isEmptyOrCalendarDay = (day: string): boolean =>
    day === '' || isCalendarDay(day);

// R12: « On l'a fait », the day of the memory (today in Paris when left empty, read from the injected clock) and a word.
export const createMarkOutingDoneFormSchema = (
    t: Translator,
    dateTimeProvider: DateTimeProvider,
) =>
    z.object({
        day: z
            .string()
            .trim()
            .refine(isEmptyOrCalendarDay, t('form.day.errors.invalid'))
            .transform((day) =>
                day === '' ? toParisDay(dateTimeProvider.now()) : day,
            ),
        note: memoryNote(t),
    });

// R12: a memory corrected, its day written again and its word.
export const createOutingMemoryFormSchema = (t: Translator) =>
    z.object({
        day: z
            .string()
            .trim()
            .min(1, { error: t('form.day.errors.required'), abort: true })
            .refine(isCalendarDay, t('form.day.errors.invalid')),
        note: memoryNote(t),
    });

export type OutingMemoryForm = z.output<
    ReturnType<typeof createOutingMemoryFormSchema>
>;

export type OutingMemoryFormInput = z.input<
    ReturnType<typeof createOutingMemoryFormSchema>
>;
