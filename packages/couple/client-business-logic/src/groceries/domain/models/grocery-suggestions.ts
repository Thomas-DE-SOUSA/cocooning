import type { GroceryListResponse } from '@cocooning/couple-contract/groceries';
import { normalizeGroceryName } from './normalize-grocery-name';

export const GROCERY_SUGGESTION_MAX_COUNT = 8;

// A product of the couple proposed while typing (R6): « on l'a » offers « Il manque », missing says « Dans la liste ».
export type GrocerySuggestion = {
    readonly productId: string;
    readonly name: string;
    readonly aisleId: string;
    readonly aisleName: string;
    readonly missing: boolean;
};

// newProductName: the typed text to offer « Nouveau produit », null when a product already has that reduced name.
export type GrocerySuggestions = {
    readonly suggestions: ReadonlyArray<GrocerySuggestion>;
    readonly newProductName: string | null;
};

const NOTHING_TYPED: GrocerySuggestions = {
    suggestions: [],
    newProductName: null,
};

const rankOf = (suggestion: GrocerySuggestion, query: string): number => {
    const reduced = normalizeGroceryName(suggestion.name);
    const exact = reduced === query ? 0 : 4;
    const missing = suggestion.missing ? 2 : 0;
    const contained = reduced.startsWith(query) ? 0 : 1;
    return exact + missing + contained;
};

const compareFor =
    (query: string) =>
    (left: GrocerySuggestion, right: GrocerySuggestion): number =>
        rankOf(left, query) - rankOf(right, query) ||
        left.name.localeCompare(right.name, 'fr', { sensitivity: 'base' });

const productsOf = (list: GroceryListResponse): GrocerySuggestion[] =>
    list.aisles.flatMap((aisle) =>
        aisle.products.map(({ productId, name, missing }) => ({
            productId,
            name,
            aisleId: aisle.aisleId,
            aisleName: aisle.name,
            missing,
        })),
    );

// R6: the products whose reduced name contains the reduced text; the exact name first, then those we have (the ones
// to mark missing), then those starting with the text, then by name, GROCERY_SUGGESTION_MAX_COUNT at most.
export const suggestGroceryProducts = (
    list: GroceryListResponse,
    text: string,
): GrocerySuggestions => {
    const query = normalizeGroceryName(text);
    if (query === '') return NOTHING_TYPED;
    const matches = productsOf(list).filter((product) =>
        normalizeGroceryName(product.name).includes(query),
    );
    const exists = matches.some(
        (product) => normalizeGroceryName(product.name) === query,
    );
    const suggestions = [...matches]
        .sort(compareFor(query))
        .slice(0, GROCERY_SUGGESTION_MAX_COUNT);
    const newProductName = exists ? null : text.trim().replace(/\s+/g, ' ');
    return { suggestions, newProductName };
};
