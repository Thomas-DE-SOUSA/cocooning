import { z } from 'zod';
import { GroceryListKindSchema } from './grocery-list-kind.zod';

export const GroceryListParamsRequestSchema = z.object({
    kind: GroceryListKindSchema,
});

export type GroceryListParamsRequest = z.infer<
    typeof GroceryListParamsRequestSchema
>;
