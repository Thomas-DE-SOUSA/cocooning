import type { GroceryProduct } from '../models/grocery-product.aggregate';

// The products are the couple's (R5): every read is scoped by coupleId. Deleted for good, never softly (decision 0078).
export abstract class GroceryProductRepository {
    // Creates or edits; an aisle gone meanwhile throws GROCERY_AISLE_NOT_FOUND, a reduced name taken
    // GROCERY_PRODUCT_NAME_TAKEN, a stale version GROCERY_PRODUCT_VERSION_CONFLICT.
    abstract save(product: GroceryProduct): Promise<void>;
    // New products only (the starter set), in one statement; nothing for an empty list.
    abstract saveAll(products: ReadonlyArray<GroceryProduct>): Promise<void>;
    abstract delete(product: GroceryProduct): Promise<void>;
    abstract findById(
        coupleId: string,
        productId: string,
    ): Promise<GroceryProduct | null>;
    // R6: the product of the couple with this reduced name, if any.
    abstract findByNormalizedName(
        coupleId: string,
        normalizedName: string,
    ): Promise<GroceryProduct | null>;
    abstract findAll(coupleId: string): Promise<ReadonlyArray<GroceryProduct>>;
    abstract count(coupleId: string): Promise<number>;
    abstract countInAisle(coupleId: string, aisleId: string): Promise<number>;
}
