import type { z } from 'zod';
import { OutingDetailsSchema } from './outing-details.zod';

// Every detail is sent again; the visibility changes by its own routes (R2).
export const EditOutingRequestSchema = OutingDetailsSchema;

export type EditOutingRequest = z.infer<typeof EditOutingRequestSchema>;
