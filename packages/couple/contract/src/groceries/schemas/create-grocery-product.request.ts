import { z } from 'zod';
import { GroceryListKindSchema } from './grocery-list-kind.zod';
import { GroceryProductNameSchema } from './grocery-product-name.zod';

// R6: a new product needs its aisle; « Il manque » in the list it was typed in, or null to start « on l'a ».
export const CreateGroceryProductRequestSchema = z.object({
    name: GroceryProductNameSchema,
    aisleId: z.uuid(),
    missingIn: GroceryListKindSchema.nullable(),
});

export type CreateGroceryProductRequest = z.infer<
    typeof CreateGroceryProductRequestSchema
>;
