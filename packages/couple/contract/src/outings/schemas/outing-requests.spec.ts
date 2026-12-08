import {
    OUTING_LABEL_NAME_MAX_LENGTH,
    OUTING_MEMORY_NOTE_MAX_LENGTH,
} from '@cocooning/couple-shared-kernel/limits';
import { CreateOutingLabelRequestSchema } from './create-outing-label.request';
import { EditOutingLabelRequestSchema } from './edit-outing-label.request';
import { EditOutingMemoryRequestSchema } from './edit-outing-memory.request';
import { MarkOutingDoneRequestSchema } from './mark-outing-done.request';
import { OutingLabelParamsRequestSchema } from './outing-label-params.request';
import { OutingMemoryParamsRequestSchema } from './outing-memory-params.request';
import { OutingParamsRequestSchema } from './outing-params.request';

const UUID = '01936b2e-7c4a-7000-8000-0000000000b1';
const BAR = { name: 'Bar', color: 'PLUM' };

describe.each([
    ['create', CreateOutingLabelRequestSchema],
    ['edit', EditOutingLabelRequestSchema],
])('Feature: the date label sent to %s (R7)', (_action, schema) => {
    it('accepts a name without its surrounding spaces and a colour', () => {
        expect(schema.parse({ ...BAR, name: ' Bar ' })).toEqual(BAR);
    });

    it('accepts the longest name', () => {
        const name = 'a'.repeat(OUTING_LABEL_NAME_MAX_LENGTH);
        expect(schema.safeParse({ ...BAR, name }).success).toBe(true);
    });

    it.each([
        ['an empty name', { name: ' ' }],
        [
            'a name too long',
            { name: 'a'.repeat(OUTING_LABEL_NAME_MAX_LENGTH + 1) },
        ],
        ['a colour outside the palette', { color: 'RED' }],
    ])('rejects %s', (_label, change) => {
        expect(schema.safeParse({ ...BAR, ...change }).success).toBe(false);
    });
});

describe('Feature: the memory of « On l’a fait » (R12, R13)', () => {
    it('accepts no day, for today, and no word', () => {
        expect(
            MarkOutingDoneRequestSchema.parse({
                day: null,
                note: null,
                visibility: 'SHARED',
            }),
        ).toEqual({ day: null, note: null, visibility: 'SHARED' });
    });

    it('accepts a day, a word without its surrounding spaces, a memory mine alone', () => {
        expect(
            MarkOutingDoneRequestSchema.parse({
                day: '2026-12-05',
                note: ' Génial ',
                visibility: 'PRIVATE',
            }),
        ).toEqual({ day: '2026-12-05', note: 'Génial', visibility: 'PRIVATE' });
    });

    it.each([
        ['a day that is not a calendar day', { day: '05/12/2026' }],
        [
            'a word too long',
            { note: 'a'.repeat(OUTING_MEMORY_NOTE_MAX_LENGTH + 1) },
        ],
        ['a memory without its visibility', { visibility: undefined }],
        ['an unknown visibility', { visibility: 'PUBLIC' }],
    ])('rejects %s', (_label, change) => {
        expect(
            MarkOutingDoneRequestSchema.safeParse({
                day: null,
                note: null,
                visibility: 'SHARED',
                ...change,
            }).success,
        ).toBe(false);
    });

    it('needs a day to edit a memory', () => {
        expect(
            EditOutingMemoryRequestSchema.safeParse({ day: null, note: null })
                .success,
        ).toBe(false);
        expect(
            EditOutingMemoryRequestSchema.safeParse({
                day: '2026-12-05',
                note: null,
            }).success,
        ).toBe(true);
    });
});

describe('Feature: the date, memory or label named in a route', () => {
    it('accepts UUIDs', () => {
        expect(OutingParamsRequestSchema.parse({ outingId: UUID })).toEqual({
            outingId: UUID,
        });
        expect(
            OutingMemoryParamsRequestSchema.parse({
                outingId: UUID,
                outingMemoryId: UUID,
            }),
        ).toEqual({ outingId: UUID, outingMemoryId: UUID });
        expect(
            OutingLabelParamsRequestSchema.parse({ outingLabelId: UUID }),
        ).toEqual({ outingLabelId: UUID });
    });

    it.each([['not-a-uuid'], ['']])('rejects %p', (id) => {
        expect(
            OutingParamsRequestSchema.safeParse({ outingId: id }).success,
        ).toBe(false);
        expect(
            OutingLabelParamsRequestSchema.safeParse({ outingLabelId: id })
                .success,
        ).toBe(false);
    });
});
