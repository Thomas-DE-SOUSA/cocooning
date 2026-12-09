import { GROCERY_AISLE_NAME_MAX_LENGTH } from '@cocooning/couple-shared-kernel/limits';
import { z } from 'zod';
import type { Translator } from '../../../shared/translator';

// R8, as the API checks it: a trimmed name of 1 to GROCERY_AISLE_NAME_MAX_LENGTH signs, to create or rename an aisle.
export const createGroceryAisleFormSchema = (t: Translator) =>
    z.object({
        name: z
            .string()
            .trim()
            .min(1, t('form.aisleName.errors.required'))
            .max(
                GROCERY_AISLE_NAME_MAX_LENGTH,
                t('form.aisleName.errors.tooLong'),
            ),
    });

export type GroceryAisleForm = z.output<
    ReturnType<typeof createGroceryAisleFormSchema>
>;

export type GroceryAisleFormInput = z.input<
    ReturnType<typeof createGroceryAisleFormSchema>
>;
