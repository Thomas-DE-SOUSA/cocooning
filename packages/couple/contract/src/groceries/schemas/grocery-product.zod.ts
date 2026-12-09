import { z } from 'zod';

// The body of a product created or edited: the GroceryProductView of the use cases.
export const GroceryProductResponseSchema = z.object({
    productId: z.string(),
    name: z.string(),
    aisleId: z.string(),
    updatedAt: z.string(),
});

export type GroceryProductResponse = z.infer<
    typeof GroceryProductResponseSchema
>;
