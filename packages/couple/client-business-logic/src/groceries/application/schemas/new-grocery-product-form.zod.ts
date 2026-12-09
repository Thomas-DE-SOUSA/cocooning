import { z } from 'zod';
import type { Translator } from '../../../shared/translator';
import { createGroceryProductFormSchema } from './grocery-product-form.zod';

// R6: « Nouveau produit », the product form and « Il manque » in the list it was typed in.
export const createNewGroceryProductFormSchema = (t: Translator) =>
    createGroceryProductFormSchema(t).extend({ missing: z.boolean() });

export type NewGroceryProductForm = z.output<
    ReturnType<typeof createNewGroceryProductFormSchema>
>;

export type NewGroceryProductFormInput = z.input<
    ReturnType<typeof createNewGroceryProductFormSchema>
>;
