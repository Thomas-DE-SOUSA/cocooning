import { z } from 'zod';

export const OutingParamsRequestSchema = z.object({
    outingId: z.uuid(),
});

export type OutingParamsRequest = z.infer<typeof OutingParamsRequestSchema>;
