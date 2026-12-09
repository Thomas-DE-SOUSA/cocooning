import type { GroceryAisleEntry } from '@cocooning/couple-client-business-logic/groceries';

// R8: the aisles in an order not yet confirmed by the API (a drag just dropped); an aisle missing from it keeps its
// place at the end, so that an aisle created meanwhile by the other is never hidden.
export function orderGroceryAisles(
    aisles: readonly GroceryAisleEntry[],
    order: readonly string[] | null,
): readonly GroceryAisleEntry[] {
    if (order === null) return aisles;
    const rank = (aisle: GroceryAisleEntry) => {
        const index = order.indexOf(aisle.aisleId);
        return index === -1 ? order.length : index;
    };
    return [...aisles].sort((left, right) => rank(left) - rank(right));
}
