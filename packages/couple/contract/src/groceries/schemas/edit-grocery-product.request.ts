import { z } from 'zod';
import { GroceryProductNameSchema } from './grocery-product-name.zod';

// R7: the name and the aisle, sent together.
export const EditGroceryProductRequestSchema = z.object({
    name: GroceryProductNameSchema,
    aisleId: z.uuid(),
});

export type EditGroceryProductRequest = z.infer<
    typeof EditGroceryProductRequestSchema
>;
