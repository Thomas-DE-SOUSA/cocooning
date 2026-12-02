import type { z } from 'zod';
import { WishDetailsSchema } from './wish-details.zod';

export const CreateWishRequestSchema = WishDetailsSchema;

export type CreateWishRequest = z.infer<typeof CreateWishRequestSchema>;
