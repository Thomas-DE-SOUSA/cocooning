import { z } from 'zod';
import { GroceryListKindSchema } from './grocery-list-kind.zod';

export const GroceryMissingProductParamsRequestSchema = z.object({
    kind: GroceryListKindSchema,
    productId: z.uuid(),
});

export type GroceryMissingProductParamsRequest = z.infer<
    typeof GroceryMissingProductParamsRequestSchema
>;
