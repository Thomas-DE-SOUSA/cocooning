import { OutingVisibilityEnum } from '@cocooning/couple-shared-kernel/enums';
import { z } from 'zod';
import { OutingMemoryNoteSchema } from './outing-memory-note.zod';

// R12: « On l'a fait », the day (today in Paris when null) and a word; R13: the memory mine alone or ours.
export const MarkOutingDoneRequestSchema = z.object({
    day: z.iso.date().nullable(),
    note: OutingMemoryNoteSchema,
    visibility: z.enum(Object.values(OutingVisibilityEnum)),
});

export type MarkOutingDoneRequest = z.infer<typeof MarkOutingDoneRequestSchema>;
