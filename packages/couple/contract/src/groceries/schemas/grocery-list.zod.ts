import { z } from 'zod';
import { GroceryListKindSchema } from './grocery-list-kind.zod';

// R2: missing or « on l'a »; who marked it missing and when, null when we have it.
const GroceryListProductSchema = z.object({
    productId: z.string(),
    name: z.string(),
    missing: z.boolean(),
    markedBy: z.string().nullable(),
    markedAt: z.string().nullable(),
});

// R3: an aisle, its products in alphabetical order and how many are missing.
const GroceryListAisleSchema = z.object({
    aisleId: z.string(),
    name: z.string(),
    missingCount: z.number(),
    products: z.array(GroceryListProductSchema),
});

// R3: one list, its aisles in the order of the shop and how many products are missing in all.
export const GroceryListResponseSchema = z.object({
    kind: GroceryListKindSchema,
    missingCount: z.number(),
    aisles: z.array(GroceryListAisleSchema),
});

export type GroceryListResponse = z.infer<typeof GroceryListResponseSchema>;

// The two cards of the tab: « Chez moi », then « Chez mon âme sœur », with how many products are missing.
export const GroceryListSummaryResponseSchema = z.object({
    items: z.array(
        z.object({ kind: GroceryListKindSchema, missingCount: z.number() }),
    ),
});

export type GroceryListSummaryResponse = z.infer<
    typeof GroceryListSummaryResponseSchema
>;
