import type { GroceryProductFormInput } from '../schemas/grocery-product-form.zod';
import type { NewGroceryProductFormInput } from '../schemas/new-grocery-product-form.zod';

// R6: « Nouveau produit « <text> » » opens with the typed text, no aisle chosen yet and « Il manque » on.
export const toNewGroceryProductFormInput = (
    name: string,
): NewGroceryProductFormInput => ({ name, aisleId: '', missing: true });

// R7: a product put back into its form, with the aisle that holds it.
export const toGroceryProductFormInput = (
    product: { readonly name: string },
    aisleId: string,
): GroceryProductFormInput => ({ name: product.name, aisleId });
