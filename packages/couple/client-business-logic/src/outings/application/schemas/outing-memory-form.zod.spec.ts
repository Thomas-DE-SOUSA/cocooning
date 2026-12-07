import { OUTING_MEMORY_NOTE_MAX_LENGTH } from '@cocooning/couple-shared-kernel/limits';
import { DeterministicDateTimeProvider } from '@cocooning/shared-kernel/testing';
import {
    createMarkOutingDoneFormSchema,
    createOutingMemoryFormSchema,
} from './outing-memory-form.zod';

const t = (key: string) => `t:${key}`;
const LATE_EVENING_IN_PARIS = new Date('2026-12-07T23:30:00.000Z');
const markDone = createMarkOutingDoneFormSchema(
    t,
    new DeterministicDateTimeProvider(LATE_EVENING_IN_PARIS),
);
const memory = createOutingMemoryFormSchema(t);
const TOO_LONG = 'a'.repeat(OUTING_MEMORY_NOTE_MAX_LENGTH + 1);

const issuesOf = (
    schema: typeof markDone | typeof memory,
    input: Record<string, unknown>,
) => {
    const result = schema.safeParse(input);
    return result.success
        ? []
        : result.error.issues.map(({ path, message }) => [
              path.join('.'),
              message,
          ]);
};

describe("Feature: « On l'a fait », the memory of a date (R12)", () => {
    it('takes today in Paris when no day is typed, from the injected clock', () => {
        expect(markDone.parse({ day: ' ', note: '' })).toEqual({
            day: '2026-12-08',
            note: null,
        });
    });

    it('keeps the day chosen and the trimmed word', () => {
        expect(
            markDone.parse({ day: '2026-11-22', note: ' Les Van Gogh ' }),
        ).toEqual({ day: '2026-11-22', note: 'Les Van Gogh' });
    });

    it.each([
        [
            'a day that is no day',
            { day: '2026-02-30', note: '' },
            'day',
            'day.errors.invalid',
        ],
        [
            'a word too long',
            { day: '', note: TOO_LONG },
            'note',
            'note.errors.tooLong',
        ],
    ])('refuses %s', (_label, input, path, key) => {
        expect(issuesOf(markDone, input)).toEqual([[path, `t:form.${key}`]]);
    });
});

describe('Feature: a memory corrected (R12)', () => {
    it('keeps the day and the word', () => {
        expect(memory.parse({ day: '2026-11-07', note: 'Mousse' })).toEqual({
            day: '2026-11-07',
            note: 'Mousse',
        });
    });

    it.each([
        ['no day', { day: ' ', note: '' }, 'day', 'day.errors.required'],
        [
            'a day badly written',
            { day: '7/11/2026', note: '' },
            'day',
            'day.errors.invalid',
        ],
        [
            'a word too long',
            { day: '2026-11-07', note: TOO_LONG },
            'note',
            'note.errors.tooLong',
        ],
    ])('refuses %s', (_label, input, path, key) => {
        expect(issuesOf(memory, input)).toEqual([[path, `t:form.${key}`]]);
    });
});
