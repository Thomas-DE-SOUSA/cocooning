import type { z } from 'zod';
import { WishDetailsSchema } from './wish-details.zod';

// R5: the author sends every detail again.
export const EditWishRequestSchema = WishDetailsSchema;

export type EditWishRequest = z.infer<typeof EditWishRequestSchema>;
