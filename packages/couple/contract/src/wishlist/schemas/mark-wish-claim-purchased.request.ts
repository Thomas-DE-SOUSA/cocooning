import { z } from 'zod';

// R8: the « Acheté » box, ticked or cleared.
export const MarkWishClaimPurchasedRequestSchema = z.object({
    purchased: z.boolean(),
});

export type MarkWishClaimPurchasedRequest = z.infer<
    typeof MarkWishClaimPurchasedRequestSchema
>;
