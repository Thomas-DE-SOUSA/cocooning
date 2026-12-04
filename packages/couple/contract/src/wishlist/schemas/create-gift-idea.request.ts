import type { z } from 'zod';
import { GiftIdeaDetailsSchema } from './gift-idea-details.zod';

export const CreateGiftIdeaRequestSchema = GiftIdeaDetailsSchema;

export type CreateGiftIdeaRequest = z.infer<typeof CreateGiftIdeaRequestSchema>;
