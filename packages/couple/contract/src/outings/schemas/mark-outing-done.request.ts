import { z } from 'zod';
import { OutingMemoryNoteSchema } from './outing-memory-note.zod';

// R12: « On l'a fait », the day (today in Paris when null) and a word.
export const MarkOutingDoneRequestSchema = z.object({
    day: z.iso.date().nullable(),
    note: OutingMemoryNoteSchema,
});

export type MarkOutingDoneRequest = z.infer<typeof MarkOutingDoneRequestSchema>;
