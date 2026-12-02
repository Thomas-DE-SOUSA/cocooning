import { z } from 'zod';

export const WishParamsRequestSchema = z.object({
    wishId: z.uuid(),
});

export type WishParamsRequest = z.infer<typeof WishParamsRequestSchema>;
