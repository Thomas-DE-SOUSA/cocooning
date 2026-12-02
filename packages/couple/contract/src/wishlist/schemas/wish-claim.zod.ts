import { z } from 'zod';
import { WishResponseSchema } from './wish.zod';

// An item of « À offrir » (R8), read by the partner who claimed it only.
export const WishClaimResponseSchema = WishResponseSchema.extend({
    wishClaimId: z.string(),
    purchased: z.boolean(),
});

export type WishClaimResponse = z.infer<typeof WishClaimResponseSchema>;

export const WishClaimListResponseSchema = z.object({
    items: z.array(WishClaimResponseSchema),
});

export type WishClaimListResponse = z.infer<typeof WishClaimListResponseSchema>;
