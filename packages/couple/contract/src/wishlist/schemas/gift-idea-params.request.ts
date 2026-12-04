import { z } from 'zod';

export const GiftIdeaParamsRequestSchema = z.object({
    giftIdeaId: z.uuid(),
});

export type GiftIdeaParamsRequest = z.infer<typeof GiftIdeaParamsRequestSchema>;
