import { GROCERY_PRODUCT_NAME_MAX_LENGTH } from '@cocooning/couple-shared-kernel/limits';
import { z } from 'zod';

// R6: trimmed, never empty, at most GROCERY_PRODUCT_NAME_MAX_LENGTH signs; the domain checks it again.
export const GroceryProductNameSchema = z
    .string()
    .trim()
    .min(1)
    .max(GROCERY_PRODUCT_NAME_MAX_LENGTH);
