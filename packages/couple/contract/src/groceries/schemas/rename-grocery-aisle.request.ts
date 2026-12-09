import { z } from 'zod';
import { GroceryAisleNameSchema } from './grocery-aisle-name.zod';

export const RenameGroceryAisleRequestSchema = z.object({
    name: GroceryAisleNameSchema,
});

export type RenameGroceryAisleRequest = z.infer<
    typeof RenameGroceryAisleRequestSchema
>;
