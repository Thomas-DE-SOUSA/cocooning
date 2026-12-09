import { z } from 'zod';

export const GroceryAisleParamsRequestSchema = z.object({
    aisleId: z.uuid(),
});

export type GroceryAisleParamsRequest = z.infer<
    typeof GroceryAisleParamsRequestSchema
>;
