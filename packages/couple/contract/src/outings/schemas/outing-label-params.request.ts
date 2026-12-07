import { z } from 'zod';

export const OutingLabelParamsRequestSchema = z.object({
    outingLabelId: z.uuid(),
});

export type OutingLabelParamsRequest = z.infer<
    typeof OutingLabelParamsRequestSchema
>;
