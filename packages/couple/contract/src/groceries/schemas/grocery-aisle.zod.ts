import { z } from 'zod';

// The body of every aisle action that returns one: the GroceryAisleView of the use cases.
export const GroceryAisleResponseSchema = z.object({
    aisleId: z.string(),
    name: z.string(),
    position: z.number(),
    updatedAt: z.string(),
});

export type GroceryAisleResponse = z.infer<typeof GroceryAisleResponseSchema>;

// The aisles of the couple, in the order of the shop (R8).
export const GroceryAisleListResponseSchema = z.object({
    items: z.array(GroceryAisleResponseSchema),
});

export type GroceryAisleListResponse = z.infer<
    typeof GroceryAisleListResponseSchema
>;
