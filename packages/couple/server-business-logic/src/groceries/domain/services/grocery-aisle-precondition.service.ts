import { GroceriesExceptionCodeEnum } from '@cocooning/couple-contract/groceries';
import { GROCERY_AISLE_MAX_COUNT } from '@cocooning/couple-shared-kernel/limits';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { GroceriesException } from '../exceptions/groceries.exception';
import type { GroceryAisle } from '../models/grocery-aisle.aggregate';
import type { GroceryAisleRepository } from '../ports/grocery-aisle.repository';
import type { GroceryProductRepository } from '../ports/grocery-product.repository';

const orderInvalid = () =>
    new GroceriesException({
        code: GroceriesExceptionCodeEnum.GROCERY_AISLE_ORDER_INVALID,
        message: 'The order names every aisle of the couple once',
    });

export class GroceryAislePreconditionService {
    constructor(
        private readonly aisleRepository: GroceryAisleRepository,
        private readonly productRepository: GroceryProductRepository,
    ) {}

    // R5: unknown or of another couple, the answer is the same.
    async loadAisle(
        context: ExecutionContext,
        aisleId: string,
    ): Promise<GroceryAisle> {
        const aisle = await this.aisleRepository.findById(
            context.coupleId,
            aisleId,
        );
        if (aisle !== null) return aisle;
        throw new GroceriesException({
            code: GroceriesExceptionCodeEnum.GROCERY_AISLE_NOT_FOUND,
            message: 'Grocery aisle not found',
        });
    }

    // R8: a new aisle goes last, within GROCERY_AISLE_MAX_COUNT; two creations at the same instant may pass it.
    async nextAislePosition(context: ExecutionContext): Promise<number> {
        const aisles = await this.aisleRepository.findAll(context.coupleId);
        if (aisles.length >= GROCERY_AISLE_MAX_COUNT)
            throw new GroceriesException({
                code: GroceriesExceptionCodeEnum.GROCERY_AISLE_LIMIT_REACHED,
                message: 'The couple has as many grocery aisles as allowed',
                context: { max: GROCERY_AISLE_MAX_COUNT },
            });
        return Math.max(-1, ...aisles.map(({ position }) => position)) + 1;
    }

    // R8: an aisle that still has products is not deleted, and the refusal says how many.
    async ensureAisleEmpty(
        context: ExecutionContext,
        aisle: GroceryAisle,
    ): Promise<void> {
        const productCount = await this.productRepository.countInAisle(
            context.coupleId,
            aisle.id.getValue(),
        );
        if (productCount === 0) return;
        throw new GroceriesException({
            code: GroceriesExceptionCodeEnum.GROCERY_AISLE_NOT_EMPTY,
            message: 'The grocery aisle still has products',
            context: { productCount },
        });
    }

    // R8: the new order names every aisle of the couple, once, and nothing else.
    async ensureCompleteOrder(
        context: ExecutionContext,
        aisleIds: ReadonlyArray<string>,
    ): Promise<void> {
        const aisles = await this.aisleRepository.findAll(context.coupleId);
        const requested = new Set(aisleIds);
        if (requested.size !== aisleIds.length) throw orderInvalid();
        if (aisles.length !== requested.size) throw orderInvalid();
        if (!aisles.every(({ id }) => requested.has(id.getValue())))
            throw orderInvalid();
    }
}
