import type { GroceryListResponse } from '@cocooning/couple-contract/groceries';

// An aisle of « Rayons »: its name, how many products it holds and their chips (R7, R8).
export type GroceryAisleEntry = {
    readonly aisleId: string;
    readonly name: string;
    readonly productCount: number;
    readonly products: ReadonlyArray<{
        readonly productId: string;
        readonly name: string;
    }>;
};

// R5, R8: every list holds every product of the couple, so any of them gives the aisles and their products.
export const presentGroceryAisles = (
    list: GroceryListResponse,
): GroceryAisleEntry[] =>
    list.aisles.map(({ aisleId, name, products }) => ({
        aisleId,
        name,
        productCount: products.length,
        products: products.map((product) => ({
            productId: product.productId,
            name: product.name,
        })),
    }));

// R8: the whole order after moving one aisle to a place, what ReorderGroceryAislesUseCase sends; an unknown aisle
// leaves the order as it was.
export const moveGroceryAisle = (
    aisleIds: ReadonlyArray<string>,
    aisleId: string,
    toIndex: number,
): string[] => {
    if (!aisleIds.includes(aisleId)) return [...aisleIds];
    const others = aisleIds.filter((id) => id !== aisleId);
    const at = Math.min(Math.max(toIndex, 0), others.length);
    return [...others.slice(0, at), aisleId, ...others.slice(at)];
};
