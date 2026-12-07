import { z } from 'zod';

export const OutingMemoryParamsRequestSchema = z.object({
    outingId: z.uuid(),
    outingMemoryId: z.uuid(),
});

export type OutingMemoryParamsRequest = z.infer<
    typeof OutingMemoryParamsRequestSchema
>;
