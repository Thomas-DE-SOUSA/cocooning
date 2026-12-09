import { GroceriesExceptionCodeEnum } from '@cocooning/couple-contract/groceries';
import { GROCERY_PRODUCT_MAX_COUNT } from '@cocooning/couple-shared-kernel/limits';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { GroceriesException } from '../exceptions/groceries.exception';
import type { GroceryProduct } from '../models/grocery-product.aggregate';
import type { GroceryProductRepository } from '../ports/grocery-product.repository';
import type { GroceryProductName } from '../value-objects/grocery-product-name.vo';

export class GroceryProductPreconditionService {
    constructor(private readonly productRepository: GroceryProductRepository) {}

    // R5: unknown, deleted or of another couple, the answer is the same.
    async loadProduct(
        context: ExecutionContext,
        productId: string,
    ): Promise<GroceryProduct> {
        const product = await this.productRepository.findById(
            context.coupleId,
            productId,
        );
        if (product !== null) return product;
        throw new GroceriesException({
            code: GroceriesExceptionCodeEnum.GROCERY_PRODUCT_NOT_FOUND,
            message: 'Grocery product not found',
        });
    }

    // Decision 0078: at most GROCERY_PRODUCT_MAX_COUNT products; two creations at the same instant may pass it.
    async ensureProductRoomLeft(context: ExecutionContext): Promise<void> {
        const count = await this.productRepository.count(context.coupleId);
        if (count < GROCERY_PRODUCT_MAX_COUNT) return;
        throw new GroceriesException({
            code: GroceriesExceptionCodeEnum.GROCERY_PRODUCT_LIMIT_REACHED,
            message: 'The couple has as many grocery products as allowed',
            context: { max: GROCERY_PRODUCT_MAX_COUNT },
        });
    }

    // R6: two products of the couple never share their reduced name; the refusal names the one that has it, for the
    // phone to offer it. The product being renamed may keep its own name. The unique index is the last barrier.
    async ensureNameFree(
        context: ExecutionContext,
        name: GroceryProductName,
        productId: string | null,
    ): Promise<void> {
        const holder = await this.productRepository.findByNormalizedName(
            context.coupleId,
            name.normalized,
        );
        if (holder === null || holder.id.getValue() === productId) return;
        throw new GroceriesException({
            code: GroceriesExceptionCodeEnum.GROCERY_PRODUCT_NAME_TAKEN,
            message: 'The couple already has a product with this name',
            context: { productId: holder.id.getValue() },
        });
    }
}
