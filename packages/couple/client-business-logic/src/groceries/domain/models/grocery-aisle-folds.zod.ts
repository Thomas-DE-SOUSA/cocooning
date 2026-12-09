import { z } from 'zod';

// R4: what the partner folded (true) or unfolded (false) by hand on this phone, by aisle; an aisle left out keeps its
// default. The web app stores it per list and checks it with this schema when it reads it back.
export const GroceryAisleFoldsSchema = z.record(z.string(), z.boolean());

export type GroceryAisleFolds = Readonly<
    z.infer<typeof GroceryAisleFoldsSchema>
>;

export const NO_GROCERY_AISLE_FOLDS: GroceryAisleFolds = {};
