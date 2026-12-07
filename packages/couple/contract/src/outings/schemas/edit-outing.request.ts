import type { z } from 'zod';
import {
    hasBothCoordinatesOrNeither,
    OutingDetailsSchema,
    POSITION_ISSUE,
} from './outing-details.zod';

// Every detail is sent again; the visibility changes by its own routes (R2).
export const EditOutingRequestSchema = OutingDetailsSchema.refine(
    hasBothCoordinatesOrNeither,
    POSITION_ISSUE,
);

export type EditOutingRequest = z.infer<typeof EditOutingRequestSchema>;
