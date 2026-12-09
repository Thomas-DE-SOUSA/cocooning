import type { GroceryProduct } from '../../domain/models/grocery-product.aggregate';

export type GroceryProductView = {
    readonly productId: string;
    readonly name: string;
    readonly aisleId: string;
    readonly updatedAt: Date;
};

export const toGroceryProductView = (
    product: GroceryProduct,
): GroceryProductView => ({
    productId: product.id.getValue(),
    name: product.name,
    aisleId: product.aisleId,
    updatedAt: product.updatedAt,
});
