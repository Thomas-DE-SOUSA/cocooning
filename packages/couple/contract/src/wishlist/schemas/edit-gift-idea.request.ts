import type { z } from 'zod';
import { GiftIdeaDetailsSchema } from './gift-idea-details.zod';

// R16: the author sends every detail again.
export const EditGiftIdeaRequestSchema = GiftIdeaDetailsSchema;

export type EditGiftIdeaRequest = z.infer<typeof EditGiftIdeaRequestSchema>;
