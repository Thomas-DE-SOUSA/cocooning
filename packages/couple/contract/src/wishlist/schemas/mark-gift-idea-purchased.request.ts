import { z } from 'zod';

// R15: the « Acheté » box of a planned idea, ticked or cleared.
export const MarkGiftIdeaPurchasedRequestSchema = z.object({
    purchased: z.boolean(),
});

export type MarkGiftIdeaPurchasedRequest = z.infer<
    typeof MarkGiftIdeaPurchasedRequestSchema
>;
