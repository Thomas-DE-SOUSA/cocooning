import { z } from 'zod';
import { GroceryAisleNameSchema } from './grocery-aisle-name.zod';

export const CreateGroceryAisleRequestSchema = z.object({
    name: GroceryAisleNameSchema,
});

export type CreateGroceryAisleRequest = z.infer<
    typeof CreateGroceryAisleRequestSchema
>;
