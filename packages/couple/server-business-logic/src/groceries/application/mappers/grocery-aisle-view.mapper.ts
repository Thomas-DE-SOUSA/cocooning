import type { GroceryAisle } from '../../domain/models/grocery-aisle.aggregate';

export type GroceryAisleView = {
    readonly aisleId: string;
    readonly name: string;
    readonly position: number;
    readonly updatedAt: Date;
};

export const toGroceryAisleView = (aisle: GroceryAisle): GroceryAisleView => ({
    aisleId: aisle.id.getValue(),
    name: aisle.name,
    position: aisle.position,
    updatedAt: aisle.updatedAt,
});

export const toGroceryAisleViews = (
    aisles: ReadonlyArray<GroceryAisle>,
): ReadonlyArray<GroceryAisleView> => aisles.map(toGroceryAisleView);
