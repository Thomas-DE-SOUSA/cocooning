import { GROCERY_PRODUCT_NAME_MAX_LENGTH } from '@cocooning/couple-shared-kernel/limits';
import { z } from 'zod';
import type { Translator } from '../../../shared/translator';

// R6, R7, as the API checks it: a trimmed name of 1 to GROCERY_PRODUCT_NAME_MAX_LENGTH signs and its aisle.
export const createGroceryProductFormSchema = (t: Translator) =>
    z.object({
        name: z
            .string()
            .trim()
            .min(1, t('form.productName.errors.required'))
            .max(
                GROCERY_PRODUCT_NAME_MAX_LENGTH,
                t('form.productName.errors.tooLong'),
            ),
        aisleId: z.string().min(1, t('form.aisle.errors.required')),
    });

export type GroceryProductForm = z.output<
    ReturnType<typeof createGroceryProductFormSchema>
>;

export type GroceryProductFormInput = z.input<
    ReturnType<typeof createGroceryProductFormSchema>
>;
