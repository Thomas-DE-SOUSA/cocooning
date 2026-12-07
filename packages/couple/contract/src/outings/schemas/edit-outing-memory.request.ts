import { z } from 'zod';
import { OutingMemoryNoteSchema } from './outing-memory-note.zod';

// R12: the day and the word of a memory, both sent again.
export const EditOutingMemoryRequestSchema = z.object({
    day: z.iso.date(),
    note: OutingMemoryNoteSchema,
});

export type EditOutingMemoryRequest = z.infer<
    typeof EditOutingMemoryRequestSchema
>;
