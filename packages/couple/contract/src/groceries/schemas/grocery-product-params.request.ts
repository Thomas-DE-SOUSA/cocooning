import { z } from 'zod';

export const GroceryProductParamsRequestSchema = z.object({
    productId: z.uuid(),
});

export type GroceryProductParamsRequest = z.infer<
    typeof GroceryProductParamsRequestSchema
>;
