import { GROCERY_AISLE_MAX_COUNT } from '@cocooning/couple-shared-kernel/limits';
import { z } from 'zod';

// R8: every aisle of the couple, once each, in the order of the shop; the domain checks they are all there.
export const ReorderGroceryAislesRequestSchema = z.object({
    aisleIds: z
        .array(z.uuid())
        .min(1)
        .max(GROCERY_AISLE_MAX_COUNT)
        .refine((ids) => new Set(ids).size === ids.length),
});

export type ReorderGroceryAislesRequest = z.infer<
    typeof ReorderGroceryAislesRequestSchema
>;
