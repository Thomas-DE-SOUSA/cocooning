import type { z } from 'zod';
import { WishDetailsSchema } from './wish-details.zod';

// R14: the card of a wish without its label, with the same bounds (decision 0067).
export const GiftIdeaDetailsSchema = WishDetailsSchema.omit({ labelId: true });

export type GiftIdeaDetails = z.infer<typeof GiftIdeaDetailsSchema>;
