import { OUTING_MEMORY_NOTE_MAX_LENGTH } from '@cocooning/couple-shared-kernel/limits';
import { z } from 'zod';

// R12: the word of a memory, optional; the domain checks it again.
export const OutingMemoryNoteSchema = z
    .string()
    .trim()
    .max(OUTING_MEMORY_NOTE_MAX_LENGTH)
    .nullable();
