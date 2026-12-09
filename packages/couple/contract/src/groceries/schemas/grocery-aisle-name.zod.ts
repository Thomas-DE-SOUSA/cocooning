import { GROCERY_AISLE_NAME_MAX_LENGTH } from '@cocooning/couple-shared-kernel/limits';
import { z } from 'zod';

// R8: trimmed, never empty, at most GROCERY_AISLE_NAME_MAX_LENGTH signs; the domain checks it again.
export const GroceryAisleNameSchema = z
    .string()
    .trim()
    .min(1)
    .max(GROCERY_AISLE_NAME_MAX_LENGTH);
