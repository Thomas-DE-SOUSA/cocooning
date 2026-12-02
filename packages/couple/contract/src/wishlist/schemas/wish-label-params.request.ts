import { z } from 'zod';

export const WishLabelParamsRequestSchema = z.object({
    wishLabelId: z.uuid(),
});

export type WishLabelParamsRequest = z.infer<
    typeof WishLabelParamsRequestSchema
>;
